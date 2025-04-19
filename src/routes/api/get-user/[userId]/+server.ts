import type { RequestHandler } from './$types';

import { osuApi } from '$lib/server';
import { error, json } from '@sveltejs/kit';
import { Ruleset } from 'osu-api-v2-js';

export const GET: RequestHandler = async ({ locals, params }) => {
	const session = await locals.auth();
	if (!session?.user) {
		throw error(401, 'Unauthorized');
	}

	const userId = parseInt(params.userId);
	if (isNaN(userId)) {
		throw error(400, 'Invalid user ID');
	}

	const user = await osuApi.getUser(userId, Ruleset.osu);

	return json(user);
};
