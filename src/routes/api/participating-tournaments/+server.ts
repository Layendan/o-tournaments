import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { registrations, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { and, eq, getTableColumns, gt, gte, lte, or } from 'drizzle-orm';

export const GET: RequestHandler = async ({ locals, url }) => {
	const session = await locals.auth();
	if (!session?.profile?.id) {
		throw error(401, 'Unauthorized');
	}

	const userId = session.profile.id;

	const limit = parseInt(url.searchParams.get('perPage') ?? '10');
	if (isNaN(limit) || limit <= 0) {
		throw error(400, 'Invalid limit parameter');
	}

	const page = parseInt(url.searchParams.get('page') ?? '1');
	if (isNaN(page) || page <= 0) {
		throw error(400, 'Invalid page parameter');
	}

	const now = new Date();
	const limitVal = Math.min(limit, 50);

	const recentTournaments = await db
		.select({
			...getTableColumns(tournaments)
		})
		.from(tournaments)
		.innerJoin(
			registrations,
			and(
				eq(registrations.tournamentId, tournaments.id),
				eq(registrations.playerId, userId),
				eq(registrations.isActive, true)
			)
		)
		.where(
			or(
				gt(tournaments.startDate, now),
				and(lte(tournaments.startDate, now), gte(tournaments.endDate, now))
			)
		) // Only include tournaments that haven't started or are ongoing
		.orderBy(tournaments.startDate)
		.limit(limitVal)
		.offset((page - 1) * limitVal);

	return json(recentTournaments, {
		headers: {
			'Cache-Control': 'public, max-age=5'
		}
	});
};
