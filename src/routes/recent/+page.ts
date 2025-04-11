import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch }) => {
	return {
		session: data.session,
		recentTournaments: fetch('/api/recent-tournaments?perPage=24')
	};
};
