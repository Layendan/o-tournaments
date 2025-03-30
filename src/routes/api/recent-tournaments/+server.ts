import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { json } from '@sveltejs/kit';
import { desc, sql } from 'drizzle-orm';

export const GET: RequestHandler = async () => {
	const recentTournaments = await db
		.select({
			id: tournaments.id,
			name: tournaments.name,
			startDate: tournaments.startDate,
			endDate: tournaments.endDate,
			shortDescription: tournaments.shortDescription,
			registrationDeadline: tournaments.registrationDeadline,
			createdAt: tournaments.createdAt
		})
		.from(tournaments)
		.orderBy(sql`${desc(tournaments.createdAt)} nulls last`)
		.limit(10);

	return json(recentTournaments, {
		headers: {
			'Cache-Control': 'public, max-age=1800'
		}
	});
};
