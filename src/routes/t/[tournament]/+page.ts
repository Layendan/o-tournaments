import type { tournaments } from '$lib/server/db/schema';
import type { InferSelectModel } from 'drizzle-orm';
import type { PageLoad } from './$types';

import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ data, fetch, params }) => {
	try {
		const tournament = await fetch(`/api/tournament/${params.tournament}`);

		if (tournament.status === 404) throw new Error('Tournament not found', { cause: 404 });

		const tournamentData: InferSelectModel<typeof tournaments> = await tournament.json();

		return {
			session: data.session,
			tournament: tournamentData
		};
	} catch (err) {
		console.error(err);

		if (err instanceof Error && err.cause === 404) throw error(404, 'Tournament not found');

		throw error(500, 'Internal Server Error');
	}
};
