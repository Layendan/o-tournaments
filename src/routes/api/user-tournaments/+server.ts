import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';

export const GET: RequestHandler = async ({ locals, url }) => {
	try {
		const session = await locals.auth();
		if (!(session?.user?.id || session?.profile?.id)) {
			return error(401, 'Unauthorized');
		}

		const userId = parseInt(session?.user?.id || session.profile!.id);
		if (isNaN(userId)) {
			return error(400, 'Invalid user ID');
		}

		const limit = parseInt(url.searchParams.get('perPage') ?? '10');
		if (isNaN(limit) || limit <= 0) {
			return error(400, 'Invalid limit parameter');
		}

		const page = parseInt(url.searchParams.get('page') ?? '1');
		if (isNaN(page) || page <= 0) {
			return error(400, 'Invalid page parameter');
		}

		const limitVal = Math.min(limit, 50);

		const recentTournaments = await db
			.select()
			.from(tournaments)
			.innerJoin(staff, and(eq(staff.tournamentId, tournaments.id), eq(staff.osuId, userId)))
			.orderBy(tournaments.startDate) // Order by how recently they started
			.limit(limitVal)
			.offset((page - 1) * limitVal);

		return json(
			recentTournaments.map((tournament) => ({
				...tournament.tournaments,
				staff: tournament.staff
			}))
		);
	} catch (err) {
		console.error('Error fetching your tournaments:', err);
		return error(500, 'Internal Server Error');
	}
};
