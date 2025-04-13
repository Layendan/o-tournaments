import type { tournaments } from '$lib/server/db/schema';
import type { InferSelectModel } from 'drizzle-orm';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
	return {
		upcomingTournaments: await new Promise<InferSelectModel<typeof tournaments>[]>(
			(resolve, reject) => {
				fetch('/api/upcoming-tournaments?perPage=24')
					.then((res) => res.json())
					.then((data) => resolve(data))
					.catch((err) => reject(err));
			}
		)
	};
};
