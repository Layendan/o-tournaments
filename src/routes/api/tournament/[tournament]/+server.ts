import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { and, eq, or } from 'drizzle-orm';

export const GET: RequestHandler = async ({ params }) => {
	const tournamentId = parseInt(params.tournament);

	if (isNaN(tournamentId)) {
		throw error(400, 'Invalid tournament ID');
	}

	const tournamentRows = await db
		.select()
		.from(tournaments)
		.where(eq(tournaments.id, tournamentId))
		.leftJoin(staff, eq(staff.tournamentId, tournaments.id));

	// Group staff into an array for the tournament
	const tournament =
		tournamentRows.length > 0
			? {
					...tournamentRows[0].tournaments,
					staff: tournamentRows.filter((row) => row.staff !== null).map((row) => row.staff)
				}
			: null;

	if (!tournament) {
		throw error(404, 'Tournament not found');
	}

	return json(tournament);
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
				and(eq(staff.osuId, userId), or(eq(staff.role, 'host'), eq(staff.role, 'admin'))),
				eq(staff.tournamentId, tournamentId)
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
