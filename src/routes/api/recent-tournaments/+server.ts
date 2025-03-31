import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { desc, sql } from 'drizzle-orm';

export const GET: RequestHandler = async () => {
	try {
		const recentTournaments = await db
			.select()
			.from(tournaments)
			.orderBy(sql`${desc(tournaments.createdAt)} nulls last`)
			.limit(10);

		return json(recentTournaments, {
			headers: {
				'Cache-Control': 'public, max-age=1800'
			}
		});
	} catch (err) {
		console.error('Error fetching recent tournaments:', err);
		return error(500, 'Internal Server Error');
	}
};
