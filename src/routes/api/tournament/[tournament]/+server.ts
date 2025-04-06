import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const tournamentId = parseInt(params.tournament);

		if (isNaN(tournamentId)) {
			return error(400, 'Invalid tournament ID');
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
			return error(404, 'Tournament not found');
		}

		return json(tournament);
	} catch (err) {
		console.error('Error fetching tournament:', err);
		return error(500, 'Internal server error');
	}
};
