import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const tournamentId = parseInt(params.tournament);

		if (isNaN(tournamentId)) {
			return error(400, 'Invalid tournament ID');
		}

		const tournamentResults = await db
			.select()
			.from(tournaments)
			.where(eq(tournaments.id, tournamentId));

		if (tournamentResults.length === 0) {
			return error(404, 'Tournament not found');
		}

		const tournament = tournamentResults[0];

		return json(tournament, {
			headers: {
				'Cache-Control': 'public, max-age=1800'
			}
		});
	} catch (err) {
		console.error('Error fetching tournament:', err);
		return error(500, 'Internal server error');
	}
};
