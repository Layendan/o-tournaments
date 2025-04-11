import type { PageServerLoad } from './$types';

import { db } from '$lib/server/db';
import { players, tournaments } from '$lib/server/db/schema';
import { count } from 'drizzle-orm';

export const load: PageServerLoad = async ({ parent }) => {
	return {
		tournamentCount: (await db.select({ count: count() }).from(tournaments))[0].count,
		participantCount: (await db.select({ count: count() }).from(players))[0].count,
		session: (await parent()).session
	};
};
