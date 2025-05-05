import type { TCountryCode } from 'countries-list';
import type { InferSelectModel } from 'drizzle-orm';
import type { RequestHandler } from './$types';

import { StaffRole } from '$lib';
import { osuApi } from '$lib/server';
import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { jsonAggBuildObject } from '$lib/server/helpers';
import { error, json } from '@sveltejs/kit';
import { and, eq, getTableColumns, isNotNull, or } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';

export const GET: RequestHandler = async ({ params }) => {
	const tournamentId = parseInt(params.tournament);

	if (isNaN(tournamentId) || tournamentId < 0) {
		throw error(400, 'Invalid tournament ID');
	}

	const [tournament] = await db
		.select({
			...getTableColumns(tournaments),
			staff: jsonAggBuildObject(
				{
					...getTableColumns(staff)
				},
				isNotNull(staff.id)
			)
		})
		.from(tournaments)
		.leftJoin(staff, eq(staff.tournamentId, tournaments.id))
		.where(eq(tournaments.id, tournamentId))
		.groupBy(tournaments.id)
		.limit(1);

	if (!tournament) {
		throw error(404, 'Tournament not found');
	}

	return json(tournament);
};

export const PATCH: RequestHandler = async ({ params, locals, request }) => {
	const tournamentId = parseInt(params.tournament);

	if (isNaN(tournamentId)) {
		throw error(400, 'Invalid tournament ID');
	}

	const session = await locals.auth();
	const userId = session?.profile?.id;

	if (!userId) {
		throw error(401, 'Unauthorized');
	}

	const requestBody = await request.json();

	if (!requestBody) {
		throw error(400, 'Invalid request body');
	}

	const userRole = await db
		.select()
		.from(staff)
		.where(
			and(
				eq(staff.tournamentId, tournamentId),
				eq(staff.osuId, userId),
				or(eq(staff.role, StaffRole.HOST), eq(staff.role, StaffRole.ADMIN))
			)
		)
		.limit(1);

	if (userRole.length === 0) {
		throw error(403, 'Forbidden');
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
	delete transformedBody.id; // Ensure ID can't be changed

	const tournamentUpdateSchema = createInsertSchema(tournaments, {
		id: (schema) => schema.optional()
	});
	const parsedTournamentRes = await tournamentUpdateSchema.spa(transformedBody);

	if (!parsedTournamentRes.success) {
		const errorDetails = parsedTournamentRes.error.flatten();
		console.error('Validation Error:', errorDetails);
		throw error(400, {
			message: 'Invalid tournament data',
			details: errorDetails
		});
	}

	const existingStaff = await db.select().from(staff).where(eq(staff.tournamentId, tournamentId));

	const staffList: { userId: number; role: InferSelectModel<typeof staff>['role'] }[] =
		requestBody.staffList ? JSON.parse(requestBody.staffList) : [];

	if (!staffList.length) {
		throw error(400, 'Staff list cannot be empty');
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

	// Determine which staff to add or remove
	const existingStaffMap = new Map(existingStaff.map((s) => [`${s.osuId}-${s.role}`, s]));

	const staffToAdd = staffList.filter(
		({ userId, role }) => !existingStaffMap.has(`${userId}-${role}`)
	);

	const staffToKeepIds = staffList.map(({ userId, role }) => `${userId}-${role}`);
	const staffToRemove = existingStaff.filter(
		(s) => !staffToKeepIds.includes(`${s.osuId}-${s.role}`)
	);

	// Fetch user profiles for new staff
	const newStaffProfiles: Omit<InferSelectModel<typeof staff>, 'id'>[] = await (async () => {
		if (staffToAdd.length === 0) {
			return [];
		}

		const uniqueUserIds = [...new Set(staffToAdd.map(({ userId }) => userId))];
		const userIdChunks = [];
		for (let i = 0; i < uniqueUserIds.length; i += 50) {
			userIdChunks.push(uniqueUserIds.slice(i, i + 50));
		}
		const profilesResponses = await Promise.all(
			userIdChunks.map((chunk) => osuApi.getUsers(chunk))
		);
		const profiles = profilesResponses.flat();

		return staffToAdd.map(({ userId, role }) => {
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
				tournamentId
			};
		});
	})();

	if (staffToAdd.length > 0) {
		const staffInsertSchema = createInsertSchema(staff, {
			id: (schema) => schema.optional(),
			tournamentId: (schema) => schema.optional(),
			country: (schema) => schema.transform((val) => val as TCountryCode),
			role: (schema) => schema.transform((val) => val as StaffRole)
		});
		const parsedStaffRes = await Promise.all(
			newStaffProfiles.map((profile) => staffInsertSchema.spa(profile))
		);

		if (!parsedStaffRes.every((res) => res.success)) {
			const errorDetails = parsedStaffRes.map((res) => res.error?.flatten());
			console.error('Validation Error:', errorDetails);
			throw error(400, {
				message: 'Invalid staff data',
				details: errorDetails
			});
		}
	}

	const updatedTournament = await db.transaction(async (trx) => {
		const [tournament] = await trx
			.update(tournaments)
			.set({
				...parsedTournamentRes.data,
				updatedAt: new Date()
			})
			.where(eq(tournaments.id, tournamentId))
			.returning();

		if (staffToRemove.length > 0) {
			await trx
				.delete(staff)
				.where(
					and(
						eq(staff.tournamentId, tournamentId),
						or(...staffToRemove.map((s) => and(eq(staff.osuId, s.osuId), eq(staff.role, s.role))))
					)
				);
		}

		if (newStaffProfiles.length > 0) {
			await trx.insert(staff).values(newStaffProfiles);
		}

		return tournament;
	});

	if (!updatedTournament) {
		throw error(404, 'Tournament not found');
	}

	return json(updatedTournament);
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	const tournamentId = parseInt(params.tournament);

	if (isNaN(tournamentId)) {
		throw error(400, 'Invalid tournament ID');
	}

	const session = await locals.auth();
	const userId = session?.profile?.id;

	if (!userId) {
		throw error(401, 'Unauthorized');
	}

	const userRole = await db
		.select()
		.from(staff)
		.where(
			and(
				eq(staff.tournamentId, tournamentId),
				eq(staff.osuId, userId),
				or(eq(staff.role, StaffRole.HOST), eq(staff.role, StaffRole.ADMIN))
			)
		)
		.limit(1);

	if (userRole.length === 0) {
		throw error(403, 'Forbidden');
	}

	const deletedTournament = await db
		.delete(tournaments)
		.where(eq(tournaments.id, tournamentId))
		.returning();

	if (deletedTournament.length === 0) {
		throw error(404, 'Tournament not found');
	}

	return json({ message: 'Tournament deleted successfully', deletedTournament });
};
