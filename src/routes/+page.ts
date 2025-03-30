import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch }) => {
	const [recentTournaments, recentlyStartedTournaments] = await Promise.all([
		fetch('/api/recent-tournaments'),
		fetch('/api/recently-started')
	]);

	return {
		session: data.session,
		recentTournaments: recentTournaments.ok
			? recentTournaments.json()
			: new Error('Failed to fetch recent tournaments'),
		recentlyStartedTournaments: recentlyStartedTournaments.ok
			? recentlyStartedTournaments.json()
			: new Error('Failed to fetch recently started tournaments')
	};
};
