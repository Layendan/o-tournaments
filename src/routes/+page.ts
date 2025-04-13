import type { tournaments } from '$lib/server/db/schema';
import type { InferSelectModel } from 'drizzle-orm';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, fetch, parent }) => {
	const recentTournaments = await new Promise<InferSelectModel<typeof tournaments>[]>(
		(resolve, reject) => {
			fetch('/api/recent-tournaments?perPage=10')
				.then((res) => res.json())
				.then((data) => resolve(data))
				.catch((err) => reject(err));
		}
	);
	const recentlyStartedTournaments = await new Promise<InferSelectModel<typeof tournaments>[]>(
		(resolve, reject) => {
			fetch('/api/recently-started?perPage=4')
				.then((res) => res.json())
				.then((data) => resolve(data))
				.catch((err) => reject(err));
		}
	);
	const upcomingTournaments = await new Promise<InferSelectModel<typeof tournaments>[]>(
		(resolve, reject) => {
			fetch('/api/upcoming-tournaments?perPage=4')
				.then((res) => res.json())
				.then((data) => resolve(data))
				.catch((err) => reject(err));
		}
	);
	const session = (await parent()).session;
	const participatingTournaments = session
		? await new Promise<InferSelectModel<typeof tournaments>[]>((resolve, reject) => {
				fetch('/api/participating-tournaments?perPage=4')
					.then((res) => res.json())
					.then((data) => resolve(data))
					.catch((err) => reject(err));
			})
		: null;

	return {
		tournamentCount: data.tournamentCount,
		participantCount: data.participantCount,
		recentTournaments,
		recentlyStartedTournaments,
		upcomingTournaments,
		participatingTournaments
	};
};
