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
		throw error(401, 'Unauthorized');
	}

	const requestBody = await request.json();

	if (!requestBody) {
		throw error(400, 'Invalid request body');
	}

	// Convert fields to the expected types
	const transformedBody = {
		...requestBody,
		startDate: requestBody.startDate
			? new Date(Date.parse(requestBody.startDate + 'Z'))
			: undefined,
		endDate: requestBody.endDate ? new Date(Date.parse(requestBody.endDate + 'Z')) : undefined,
		registrationDeadline: requestBody.registrationDeadline
			? new Date(Date.parse(requestBody.registrationDeadline + 'Z'))
			: undefined
	};

	const tournamentInsertSchema = createInsertSchema(tournaments);
	const parsedTournamentRes = await tournamentInsertSchema.spa(transformedBody);

	if (!parsedTournamentRes.success) {
		console.error('Validation Error:', parsedTournamentRes.error.flatten());
		throw error(400, {
			message: 'Invalid tournament data',
			details: parsedTournamentRes.error.flatten()
		});
	}

	const profile = session.profile as OsuProfile;

	const date = new Date();
	const [dbTournament] = await db
		.insert(tournaments)
		.values({
			...parsedTournamentRes.data,
			createdAt: date,
			updatedAt: date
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
