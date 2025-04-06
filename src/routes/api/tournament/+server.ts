import type { OsuProfile } from '@auth/sveltekit/providers/osu';
import type { TCountryCode } from 'countries-list';
import type { RequestHandler } from './$types';

import { db } from '$lib/server/db';
import { staff, tournaments } from '$lib/server/db/schema';
import { error, json } from '@sveltejs/kit';
import { createInsertSchema } from 'drizzle-zod';

export const POST: RequestHandler = async ({ request, locals }) => {
	const session = await locals.auth();
	if (!session?.profile) {
		return error(401, 'Unauthorized');
	}

	const requestBody = await request.json();

	if (!requestBody) {
		return error(400, 'Invalid request body');
	}

	// Convert fields to the expected types
	const transformedBody = {
		...requestBody,
		startDate: requestBody.startDate ? new Date(requestBody.startDate) : undefined,
		endDate: requestBody.endDate ? new Date(requestBody.endDate) : undefined,
		registrationDeadline: requestBody.registrationDeadline
			? new Date(requestBody.registrationDeadline)
			: undefined
	};

	const tournamentInsertSchema = createInsertSchema(tournaments);
	const parsedTournamentRes = await tournamentInsertSchema.spa(transformedBody);

	if (!parsedTournamentRes.success) {
		console.error('Validation Error:', parsedTournamentRes.error.flatten());
		return error(400, {
			message: 'Invalid tournament data',
			details: parsedTournamentRes.error.flatten()
		});
	}

	const profile = session.profile as OsuProfile;

	const [dbTournament] = await db
		.insert(tournaments)
		.values({
			...parsedTournamentRes.data,
			createdAt: new Date(),
			updatedAt: new Date()
		})
		.returning();

	await db.insert(staff).values({
		username: profile.username,
		profilePicture: profile.avatar_url,
		osuId: profile.id,
		role: 'host',
		country: profile.country_code as TCountryCode,
		tournamentId: dbTournament.id
	});

	return json(dbTournament, { status: 201 });
};
