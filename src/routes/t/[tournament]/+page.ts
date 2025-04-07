import type { staff, tournaments } from '$lib/server/db/schema';
import type { InferSelectModel } from 'drizzle-orm';
import type { PageLoad } from './$types';

import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ data, fetch, params }) => {
	const tournamentRes = await fetch(`/api/tournament/${params.tournament}`);

	if (!tournamentRes.ok) {
		throw error(tournamentRes.status, await tournamentRes.text());
	}

	const tournamentJson: InferSelectModel<typeof tournaments> & {
		staff: InferSelectModel<typeof staff>[];
	} = await tournamentRes.json();

	return {
		session: data.session,
		tournament: tournamentJson
	};
};
