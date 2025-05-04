import type { User } from 'osu-api-v2-js';
import type { RequestHandler } from './$types';

import { osuApi } from '$lib/server';
import { error, json } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals, request }) => {
	const session = await locals.auth();
	if (!session?.user) {
		throw error(401, 'Unauthorized');
	}

	const userIds: number[] = await request.json();
	if (
		!Array.isArray(userIds) ||
		userIds.length === 0 ||
		!userIds.every((id) => typeof id === 'number')
	) {
		throw error(400, 'Invalid user IDs');
	}

	const users = await osuApi.getUsers([...new Set(userIds)]);

	const userRecords = users.reduce(
		(acc, user) => {
			if (user) {
				acc[user.id] = {
					...user
				};
			}
			return acc;
		},
		{} as Record<number, User.WithCountryCoverGroupsTeamStatisticsrulesets>
	);

	return json(userRecords);
};
