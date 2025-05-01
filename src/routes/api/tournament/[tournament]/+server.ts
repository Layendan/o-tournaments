import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { jsonAggBuildObject } from '$lib/server/helpers';
import { error, json } from '@sveltejs/kit';
import { and, eq, getTableColumns, isNotNull, or } from 'drizzle-orm';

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
		.groupBy(tournaments.id);

	if (!tournament) {
		throw error(404, 'Tournament not found');
	}

	return json(tournament);
};

export const PATCH: RequestHandler = async ({ params, locals }) => {
	const tournamentId = parseInt(params.tournament);

	if (isNaN(tournamentId)) {
		throw error(400, 'Invalid tournament ID');
	}

	const session = await locals.auth();
	const userId = session?.profile?.id;

	if (!userId) {
		throw error(401, 'Unauthorized');
	}

	return error(500, 'Not yet implemented');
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
				or(eq(staff.role, 'host'), eq(staff.role, 'admin'))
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
