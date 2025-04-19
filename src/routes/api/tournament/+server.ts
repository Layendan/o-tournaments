import type { TCountryCode } from 'countries-list';
import type { InferSelectModel } from 'drizzle-orm';
import type { RequestHandler } from './$types';

import { osuApi } from '$lib/server';
import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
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

	const profiles = await osuApi.getUsers(staffList.map(({ userId }) => userId));

	const transformedProfiles = profiles.map((profile) => {
		return {
			username: profile.username,
			profilePicture: profile.avatar_url,
			osuId: profile.id,
			role: (() => {
				const matchingStaff = staffList.find((staff) => staff.userId === profile.id);
				if (!matchingStaff) {
					throw error(400, `No matching staff entry found for userId: ${profile.id}`);
				}
				return matchingStaff.role;
			})(),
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

	await db.insert(staff).values(
		parsedStaffRes.map((res) => ({
			...res.data!,
			country: res.data!.country as TCountryCode,
			tournamentId: dbTournament.id
		}))
	);

	return json(dbTournament, { status: 201 });
};
