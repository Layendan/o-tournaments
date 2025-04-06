import type { staff, tournaments } from '$lib/server/db/schema';
import type { InferSelectModel } from 'drizzle-orm';
import type { PageLoad } from './$types';

import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ data, fetch, params }) => {
	try {
		const tournamentRes = await fetch(`/api/tournament/${params.tournament}`);

		if (tournamentRes.status === 404) throw new Error('Tournament not found', { cause: 404 });

		const tournamentJson: InferSelectModel<typeof tournaments> & {
			staff: InferSelectModel<typeof staff>[];
		} = await tournamentRes.json();

		return {
			session: data.session,
			tournament: tournamentJson
		};
	} catch (err) {
		console.error(err);

		if (err instanceof Error && err.cause === 404) throw error(404, 'Tournament not found');

		throw error(500, 'Internal Server Error');
	}
};
