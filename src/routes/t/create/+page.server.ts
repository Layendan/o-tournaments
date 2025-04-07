import type { Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

import { parse } from 'querystring';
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

		const requestBody = await request.text();

		if (!requestBody) {
			return fail(400, { message: 'Invalid request body' });
		}

		// Parse the URL-encoded request body
		const parsedBody = parse(requestBody);

		// Convert fields to the expected types
		const transformedBody = {
			...parsedBody,
			isBadged: parsedBody.isBadged ? (parsedBody.isBadged as string) === 'true' : false,
			startDate: parsedBody.startDate ? new Date(parsedBody.startDate as string) : undefined,
			endDate: parsedBody.endDate ? new Date(parsedBody.endDate as string) : undefined,
			registrationDeadline: parsedBody.registrationDeadline
				? new Date(parsedBody.registrationDeadline as string)
				: undefined,
			minRank: parsedBody.minRank ? parseInt(parsedBody.minRank as string) : undefined,
			maxRank: parsedBody.maxRank ? parseInt(parsedBody.maxRank as string) : undefined,
			graceRank: parsedBody.graceRank ? parseInt(parsedBody.graceRank as string) : undefined,
			format: parsedBody.format ? parseInt(parsedBody.format as string) : undefined,
			teamSize: parsedBody.teamSize ? parseInt(parsedBody.teamSize as string) : undefined,
			teamsCount: parsedBody.teamsCount ? parseInt(parsedBody.teamsCount as string) : undefined
		};

		const response = await fetch('/api/tournament', {
			method: 'POST',
			body: JSON.stringify(transformedBody)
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
