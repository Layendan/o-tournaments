import type { Actions } from '@sveltejs/kit';

import { fail, redirect } from '@sveltejs/kit';

export const actions: Actions = {
	default: async ({ request, locals, fetch, params }) => {
		if (!params.tournament) {
			return fail(400, { message: 'Invalid tournament ID' });
		}

		const session = await locals.auth();

		if (!session) {
			return fail(401, { message: 'Unauthorized' });
		}

		const formData = await request.formData();

		if (!formData) {
			return fail(400, { message: 'Invalid request body' });
		}

		const transformedBody = {
			...Object.fromEntries(formData.entries()),
			isBadged: !!formData.get('isBadged'),
			minRank: formData.get('minRank') ? parseInt(formData.get('minRank') as string) : null,
			maxRank: formData.get('maxRank') ? parseInt(formData.get('maxRank') as string) : null,
			graceRank: formData.get('graceRank') ? parseInt(formData.get('graceRank') as string) : null,
			format: formData.get('format') ? parseInt(formData.get('format') as string) : null,
			teamSize: formData.get('teamSize') ? parseInt(formData.get('teamSize') as string) : null,
			teamsCount: formData.get('teamsCount') ? parseInt(formData.get('teamsCount') as string) : null
		};

		const response = await fetch(`/api/tournament/${params.tournament}`, {
			method: 'PATCH',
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
