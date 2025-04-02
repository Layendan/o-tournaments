import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { desc, sql } from 'drizzle-orm';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const limit = parseInt(url.searchParams.get('perPage') ?? '10');
		if (isNaN(limit) || limit <= 0) {
			return error(400, 'Invalid limit parameter');
		}

		const page = parseInt(url.searchParams.get('page') ?? '1');
		if (isNaN(page) || page <= 0) {
			return error(400, 'Invalid page parameter');
		}

		const recentTournaments = await db
			.select()
			.from(tournaments)
			.orderBy(sql`${desc(tournaments.createdAt)} nulls last`)
			.limit(limit)
			.offset((page - 1) * limit);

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
