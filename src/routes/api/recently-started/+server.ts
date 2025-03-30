import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { tournaments } from '$lib/server/db/schema';
import { sql } from 'drizzle-orm';

export const GET: RequestHandler = async () => {
	const now = new Date();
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
		.where(sql`${tournaments.startDate} <= ${now}`) // Only get tournaments that have already started
		.orderBy(sql`${now}::timestamp - ${tournaments.startDate}::timestamp`) // Order by how recently they started
		.limit(10);

	return new Response(JSON.stringify(recentTournaments), {
		headers: {
			'Content-Type': 'application/json',
			'Cache-Control': 'public, max-age=1800',
			Vary: 'Accept-Encoding'
		}
	});
};
