import type { User } from 'osu-api-v2-js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ fetch }) => {
	async function getUser(osuId: number) {
		const response = await fetch(`/api/get-user/${osuId}`);
		if (!response.ok) {
			throw new Error(`Failed to fetch user: ${response.statusText}`);
		}
		const user: User.Extended = await response.json();
		return user;
	}

	return {
		getUser
	};
};
