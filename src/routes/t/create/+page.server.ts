import type { Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

import { error, fail, redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ parent }) => {
	const data = await parent();

	if (!data.session) return error(401, 'Unauthorized');

	return data;
};

export const actions: Actions = {
	default: async ({ request, locals, fetch }) => {
		const session = await locals.auth();

		if (!session) {
			return fail(401, { message: 'Unauthorized' });
		}

		const formData = await request.formData();

		if (!formData) {
			return fail(400, { message: 'Invalid request body' });
		}

		formData.delete('countryRestrictionsVisible');

		const transformedBody = {
			...Object.fromEntries(formData.entries()),
			isBadged: !!formData.get('isBadged'),
			minRank: formData.get('minRank') ? parseInt(formData.get('minRank') as string) : undefined,
			maxRank: formData.get('maxRank') ? parseInt(formData.get('maxRank') as string) : undefined,
			graceRank: formData.get('graceRank')
				? parseInt(formData.get('graceRank') as string)
				: undefined,
			format: formData.get('format') ? parseInt(formData.get('format') as string) : undefined,
			teamSize: formData.get('teamSize') ? parseInt(formData.get('teamSize') as string) : undefined,
			teamsCount: formData.get('teamsCount')
				? parseInt(formData.get('teamsCount') as string)
				: undefined
		};

		const response = await fetch('/api/tournament', {
			method: 'POST',
			body: JSON.stringify(transformedBody),
			headers: {
				'Content-Type': 'application/json'
			}
		});

		if (!response.ok) {
			const errorData = await response.json();
			console.error('Error creating tournament:', errorData);
			return fail(response.status, errorData);
		}

		const tournament: { id: number } = await response.json();
		if (!tournament) {
			return fail(500, { message: 'Failed to create tournament' });
		}

		return redirect(303, `/t/${tournament.id}`);
	}
};
