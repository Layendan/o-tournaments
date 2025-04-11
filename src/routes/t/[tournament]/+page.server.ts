import type { Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

import { fail, redirect } from '@sveltejs/kit';

export const load: PageServerLoad = ({ parent }) => {
	return parent();
};

export const actions: Actions = {
	delete: async ({ params, locals, fetch }) => {
		const session = locals.auth();

		if (!params.tournament) {
			return fail(400, { message: 'Invalid tournament ID' });
		}

		const tournamentId = parseInt(params.tournament);
		if (isNaN(tournamentId)) {
			return fail(400, { message: 'Invalid tournament ID' });
		}

		const userId = (await session)?.profile?.id;
		if (!userId) {
			return fail(401, { message: 'Unauthorized' });
		}

		const response = await fetch(`/api/tournament/${tournamentId}`, {
			method: 'DELETE'
		});

		if (!response.ok) {
			return fail(response.status, { message: await response.text() });
		}

		return redirect(303, '/');
	}
};
