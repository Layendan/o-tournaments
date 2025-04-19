import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { and, desc, eq, getTableColumns } from 'drizzle-orm';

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

	const limitVal = Math.min(limit, 50);

	const userTournaments = await db
		.select({
			...getTableColumns(tournaments)
		})
		.from(tournaments)
		.innerJoin(staff, and(eq(staff.osuId, userId), eq(staff.tournamentId, tournaments.id)))
		.orderBy(desc(tournaments.createdAt))
		.limit(limitVal)
		.offset((page - 1) * limitVal);

	return json(userTournaments);
};
