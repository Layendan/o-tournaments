import type { tournaments } from '$lib/server/db/schema';
import type { InferSelectModel } from 'drizzle-orm';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch }) => {
	return {
		session: data.session,
		tournamentCount: data.tournamentCount,
		participantCount: data.participantCount,
		// Remove awaits to make it client-side
		recentTournaments: await new Promise<InferSelectModel<typeof tournaments>[]>(
			(resolve, reject) => {
				fetch('/api/recent-tournaments?perPage=10')
					.then((res) => res.json())
					.then((data) => resolve(data))
					.catch((err) => reject(err));
			}
		),
		recentlyStartedTournaments: await new Promise<InferSelectModel<typeof tournaments>[]>(
			(resolve, reject) => {
				fetch('/api/recently-started?perPage=4')
					.then((res) => res.json())
					.then((data) => resolve(data))
					.catch((err) => reject(err));
			}
		),
		participatingTournaments: data.session
			? await new Promise<InferSelectModel<typeof tournaments>[]>((resolve, reject) => {
					fetch('/api/participating-tournaments?perPage=4')
						.then((res) => res.json())
						.then((data) => resolve(data))
						.catch((err) => reject(err));
				})
			: null
	};
};
