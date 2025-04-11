import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch }) => {
	return {
		session: data.session,
		tournamentCount: data.tournamentCount,
		participantCount: data.participantCount,
		recentTournaments: fetch('/api/recent-tournaments?perPage=10'),
		recentlyStartedTournaments: fetch('/api/recently-started?perPage=4'),
		participatingTournaments: data.session
			? fetch('/api/participating-tournaments?perPage=4')
			: null
	};
};
