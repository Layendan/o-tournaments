import type { RequestHandler } from './$types';

import { tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { createInsertSchema } from 'drizzle-zod';

export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const session = await locals.auth();
		if (!session) {
			return error(401, 'Unauthorized');
		}

		const requestBody = await request.json();

		if (!requestBody) {
			return error(400, 'Invalid request body');
		}

		const tournamentInsertSchema = createInsertSchema(tournaments);
		const parsedTournamentRes = await tournamentInsertSchema.spa(requestBody);

		if (!parsedTournamentRes.success) {
			return error(400, {
				message: 'Invalid tournament data',
				details: parsedTournamentRes.error.flatten()
			});
		}

		// TODO: Implement the actual tournament creation logic
		return json(
			{
				message: 'Tournament created successfully',
				tournament: {
					...parsedTournamentRes.data,
					id: Math.random().toString(36).substring(2, 15), // Mock ID generation
					createdAt: new Date().toISOString(),
					updatedAt: new Date().toISOString()
				}
			},
			{ status: 201 }
		);
	} catch (err) {
		console.error('Error in POST tournament:', err);
		return error(500, 'Internal server error');
	}
};
