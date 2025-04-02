import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch }) => {
	return {
		session: data.session,
		recentTournaments: fetch('/api/recent-tournaments?perPage=5'),
		recentlyStartedTournaments: fetch('/api/recently-started?perPage=5'),
		userTournaments: data.session ? fetch('/api/user-tournaments?perPage=5') : null
	};
};
