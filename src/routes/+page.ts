import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch }) => {
	return {
		session: data.session,
		recentTournaments: fetch('/api/recent-tournaments'),
		recentlyStartedTournaments: fetch('/api/recently-started'),
		userTournaments: data.session ? fetch('/api/user-tournaments') : null
	};
};
