import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch }) => {
	return {
		session: data.session,
		recentTournaments: fetch('/api/recent-tournaments?perPage=4'),
		recentlyStartedTournaments: fetch('/api/recently-started?perPage=4'),
		userTournaments: data.session ? fetch('/api/user-tournaments?perPage=4') : null
	};
};
