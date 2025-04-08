import type { PageServerLoad } from './$types';

import { error } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ parent }) => {
	const data = await parent();

	if (!data.session) {
		throw error(401, 'Unauthorized');
	}

	return data;
};
