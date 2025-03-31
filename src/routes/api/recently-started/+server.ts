import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { lte } from 'drizzle-orm';

export const GET: RequestHandler = async () => {
	try {
		const now = new Date();
		const recentTournaments = await db
			.select()
			.from(tournaments)
			.where(lte(tournaments.startDate, now)) // Only include tournaments that have started
			.orderBy(tournaments.startDate) // Order by how recently they started
			.limit(10);

		return json(recentTournaments, {
			headers: {
				'Cache-Control': 'public, max-age=1800'
			}
		});
	} catch (err) {
		console.error('Error fetching recently started tournaments:', err);
		return error(500, 'Internal Server Error');
	}
};
