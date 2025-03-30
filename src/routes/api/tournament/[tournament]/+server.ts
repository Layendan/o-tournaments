import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';

export const GET: RequestHandler = async ({ params }) => {
	const tournamentIdParam = params.tournament;
	if (!tournamentIdParam) {
		return new Response('Tournament ID is required', { status: 400 });
	}

	const tournamentId = parseInt(tournamentIdParam);
	if (isNaN(tournamentId)) {
		return new Response('Invalid Tournament ID', { status: 400 });
	}

	const tournamentResults = await db
		.select()
		.from(tournaments)
		.where(eq(tournaments.id, tournamentId));

	if (tournamentResults.length === 0) {
		return new Response('Tournament not found', { status: 404 });
	}

	const tournament = tournamentResults[0];

	return json(tournament, {
		headers: {
			'Cache-Control': 'public, max-age=1800'
		}
	});
};
