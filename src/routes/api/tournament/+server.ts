import type { TCountryCode } from 'countries-list';
import type { InferSelectModel } from 'drizzle-orm';
import type { RequestHandler } from './$types';

import { osuApi } from '$lib/server';
import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';

export const POST: RequestHandler = async ({ request, locals }) => {
	const session = await locals.auth();
	if (!session?.profile) {
		throw error(401, 'Unauthorized');
	}

	const requestBody = await request.json();

	if (!requestBody) {
		throw error(400, 'Invalid request body');
	}

	// Convert fields to the expected types
	const transformedBody = {
		...requestBody,
		startDate: requestBody.startDate
			? new Date(Date.parse(requestBody.startDate + 'Z'))
			: undefined,
		endDate: requestBody.endDate ? new Date(Date.parse(requestBody.endDate + 'Z')) : undefined,
		registrationDeadline: requestBody.registrationDeadline
			? new Date(Date.parse(requestBody.registrationDeadline + 'Z'))
			: undefined
	};
	delete transformedBody.staffList;

	const tournamentInsertSchema = createInsertSchema(tournaments);
	const parsedTournamentRes = await tournamentInsertSchema.spa(transformedBody);

	if (!parsedTournamentRes.success) {
		const errorDetails = parsedTournamentRes.error.flatten();
		console.error('Validation Error:', errorDetails);
		throw error(400, {
			message: 'Invalid tournament data',
			details: errorDetails
		});
	}

	const staffList: { userId: number; role: InferSelectModel<typeof staff>['role'] }[] =
		await JSON.parse(requestBody.staffList);

	if (!(staffList && staffList.length > 0)) {
		throw error(400, 'Invalid staff list');
	}

	if (!staffList.find(({ role }) => role === 'host' || role === 'admin')) {
		throw error(400, 'At least one host or admin is required');
	}

	// Check for duplicate userIds + roles in staffList
	const duplicateStaff = staffList.filter(
		({ userId, role }, index) =>
			staffList.findIndex((staff) => staff.userId === userId && staff.role === role) !== index
	);
	if (duplicateStaff.length > 0) {
		const duplicateUserIds = duplicateStaff.map(({ userId }) => userId);
		throw error(400, `Duplicate userIds found: ${duplicateUserIds.join(', ')}`);
	}

	const uniqueUserIds = [...new Set(staffList.map(({ userId }) => userId))];
	// Split into chunks of 50 users for API limits
	const userIdChunks = [];
	for (let i = 0; i < uniqueUserIds.length; i += 50) {
		userIdChunks.push(uniqueUserIds.slice(i, i + 50));
	}
	const profilesResponses = await Promise.all(userIdChunks.map((chunk) => osuApi.getUsers(chunk)));
	const profiles = profilesResponses.flat();

	const transformedProfiles = staffList.map(({ userId, role }) => {
		const profile = profiles.find((profile) => profile.id === userId);
		if (!profile) {
			throw error(400, `No matching profile found for userId: ${userId}`);
		}

		return {
			username: profile.username,
			profilePicture: profile.avatar_url,
			osuId: profile.id,
			role,
			country: profile.country_code as TCountryCode,
			tournamentId: -1 // For zod validation
		};
	});

	const staffInsertSchema = createInsertSchema(staff);
	const parsedStaffRes = await Promise.all(
		transformedProfiles.map((profile) => staffInsertSchema.spa(profile))
	);

	if (parsedStaffRes.some((res) => !res.success)) {
		const errorDetails = parsedStaffRes.map((res) => res.error?.flatten());
		console.error('Validation Error:', errorDetails);
		throw error(400, {
			message: 'Invalid staff data',
			details: errorDetails
		});
	}

	const [dbTournament] = await db.insert(tournaments).values(parsedTournamentRes.data).returning();

	try {
		await db.insert(staff).values(
			parsedStaffRes.map((res) => ({
				...res.data!,
				country: res.data!.country as TCountryCode,
				tournamentId: dbTournament.id
			}))
		);
	} catch (err) {
		console.error('Error inserting staff:', err);

		// Delete tournament, cascades to newly created staff
		await db.delete(tournaments).where(eq(tournaments.id, dbTournament.id));

		throw error(500, 'Failed to insert staff');
	}

	return json(dbTournament, { status: 201 });
};
