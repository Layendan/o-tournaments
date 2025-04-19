import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { desc } from 'drizzle-orm';

export const GET: RequestHandler = async ({ url }) => {
	const limit = parseInt(url.searchParams.get('perPage') ?? '10');
	if (isNaN(limit) || limit <= 0) {
		throw error(400, 'Invalid limit parameter');
	}

	const page = parseInt(url.searchParams.get('page') ?? '1');
	if (isNaN(page) || page <= 0) {
		throw error(400, 'Invalid page parameter');
	}

	const limitVal = Math.min(limit, 50);

	const recentTournaments = await db
		.select()
		.from(tournaments)
		.orderBy(desc(tournaments.createdAt))
		.limit(limitVal)
		.offset((page - 1) * limitVal);

	return json(recentTournaments, {
		headers: {
			'Cache-Control': 'public, max-age=5'
		}
	});
};
