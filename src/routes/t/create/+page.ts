import type { User } from 'osu-api-v2-js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ fetch }) => {
	async function getUser(osuId: number) {
		const response = await fetch(`/api/get-user/${osuId}`);
		const user: User.Extended = await response.json();
		return user;
	}

	return {
		getUser
	};
};
