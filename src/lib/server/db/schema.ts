import type { TCountryCode } from 'countries-list';

import {
	boolean,
	integer,
	jsonb,
	numeric,
	pgEnum,
	pgTable,
	serial,
	smallint,
	text,
	timestamp,
	varchar
} from 'drizzle-orm/pg-core';
// Requires ../ instead of $lib for drizzle push
import { StaffRole } from '../../index';

// Define enum types
export const matchStatusEnum = pgEnum('match_status', ['scheduled', 'completed', 'canceled']);
export const mapCategoryEnum = pgEnum('map_category', ['NM', 'HD', 'HR', 'DT', 'FM', 'TB']);
export const staffRoleEnum = pgEnum('staff_role', StaffRole);
export const banPickTypeEnum = pgEnum('ban_pick_type', ['ban', 'pick']);
export const bracketTypeEnum = pgEnum('bracket_type', [
	'single elimination',
	'double elimination',
	'swiss',
	'round robin',
	'GSL',
	'group stage'
]);

type TournamentDescription = {
	sectionTitle: string;
	sectionDescription: string;
	sectionImage: string | null;
};
type PlayerScore = {
	playerId: number;
	score: number;
};
type PlayerMods = {
	playerId: number;
	mods: string[];
};

// Tournament Structure
export const tournaments = pgTable('tournaments', {
	id: serial('id').primaryKey(),
	name: varchar('name', { length: 100 }).notNull(),
	startDate: timestamp('start_date').notNull(),
	endDate: timestamp('end_date').notNull(),
	shortDescription: varchar('short_description', { length: 256 }).notNull(), // Short description for the tournament
	thumbnail: varchar('thumbnail', { length: 512 }).notNull(), // URL to the thumbnail image
	description: jsonb('description').$type<TournamentDescription[]>(), // JSON array of {sectionTitle, sectionDescription, sectionImage}
	registrationDeadline: timestamp('registration_deadline').notNull(),
	minRank: integer('min_rank'),
	maxRank: integer('max_rank'),
	graceRank: integer('grace_rank').notNull().default(0),
	countryRestriction: jsonb('country_restriction').$type<TCountryCode[]>(), // JSON array of country codes
	format: integer('format').notNull().default(1), // 1: 1v1, 2: 2v2, 3: 3v3, etc.
	teamSize: integer('team_size').notNull().default(1),
	teamsCount: integer('teams_count'),
	bracketType: bracketTypeEnum('bracket_type').notNull(),
	isBadged: boolean('is_badged').default(false),
	discordLink: varchar('discord_link', { length: 256 }),
	sheetLink: varchar('sheet_link', { length: 256 }),
	forumLink: varchar('forum_link', { length: 256 }),
	youtubeLink: varchar('youtube_link', { length: 256 }),
	twitchLink: varchar('twitch_link', { length: 256 }),
	createdAt: timestamp('created_at').defaultNow(),
	updatedAt: timestamp('updated_at').defaultNow()
});

// Player Data
export const players = pgTable('players', {
	osuId: integer('osu_id').primaryKey(),
	username: varchar('username', { length: 50 }).notNull(),
	rank: integer('rank'),
	country: varchar('country', { length: 2 }),
	discordUsername: varchar('discord_username', { length: 100 }),
	registrationDate: timestamp('registration_date').defaultNow(),
	seedValue: integer('seed_value').default(0),
	tournamentHistory: text('tournament_history')
});

// Teams table
export const teams = pgTable('teams', {
	id: serial('id').primaryKey(),
	name: varchar('name', { length: 100 }).notNull(),
	captainId: integer('captain_id')
		.references(() => players.osuId)
		.notNull(),
	tournamentId: integer('tournament_id').references(() => tournaments.id),
	createdAt: timestamp('created_at').defaultNow(),
	logo: varchar('logo', { length: 256 }),
	isActive: boolean('is_active').default(true)
});

// Team Members
export const teamMembers = pgTable('team_members', {
	id: serial('id').primaryKey(),
	teamId: integer('team_id')
		.references(() => teams.id)
		.notNull(),
	playerId: integer('player_id')
		.references(() => players.osuId)
		.notNull(),
	joinedAt: timestamp('joined_at').defaultNow(),
	isActive: boolean('is_active').default(true)
});

// Tournament Stages
export const stages = pgTable('stages', {
	id: serial('id').primaryKey(),
	tournamentId: integer('tournament_id').references(() => tournaments.id),
	name: varchar('name', { length: 50 }).notNull(), // RO32, RO16, QF, SF, Finals
	matchFormat: varchar('match_format', { length: 10 }).notNull(), // BO5, BO7
	order: smallint('order').notNull()
});

// Maps
export const maps = pgTable('maps', {
	mapId: integer('map_id').primaryKey(), // osu! beatmap ID
	mapName: varchar('map_name', { length: 256 }).notNull(),
	artist: varchar('artist', { length: 256 }),
	difficulty: varchar('difficulty', { length: 100 }),
	starRating: numeric('star_rating', { precision: 3, scale: 2 }),
	category: mapCategoryEnum('category').notNull(),
	bpm: integer('bpm'),
	length: integer('length') // in seconds
});

// Mappools
export const mappools = pgTable('mappools', {
	id: serial('id').primaryKey(),
	tournamentId: integer('tournament_id').references(() => tournaments.id),
	stageId: integer('stage_id').references(() => stages.id),
	mapId: integer('map_id').references(() => maps.mapId),
	releaseDate: timestamp('release_date')
});

// Matches
export const matches = pgTable('matches', {
	id: serial('id').primaryKey(),
	tournamentId: integer('tournament_id').references(() => tournaments.id),
	stageId: integer('stage_id').references(() => stages.id),
	team1Id: integer('team1_id').references(() => teams.id),
	team2Id: integer('team2_id').references(() => teams.id),
	scheduledTime: timestamp('scheduled_time'),
	actualStartTime: timestamp('actual_start_time'),
	refereeId: integer('referee_id').references(() => staff.id),
	streamerId: integer('streamer_id').references(() => staff.id),
	status: matchStatusEnum('status').notNull(),
	winnerId: integer('winner_id').references(() => teams.id),
	scoreSummary: varchar('score_summary', { length: 20 }),
	isStreamed: boolean('is_streamed').default(false),
	streamLink: varchar('stream_link', { length: 256 }),
	vodLink: varchar('vod_link', { length: 256 }),
	selfRef: boolean('self_ref').default(false)
});

// Match Details
export const matchDetails = pgTable('match_details', {
	id: serial('id').primaryKey(),
	matchId: integer('match_id').references(() => matches.id),
	mapId: integer('map_id').references(() => maps.mapId),
	team1TotalScore: integer('team1_total_score'),
	team2TotalScore: integer('team2_total_score'),
	team1PlayerScores: jsonb('team1_player_scores').$type<PlayerScore[]>(), // JSON array of {playerId, score}
	team2PlayerScores: jsonb('team2_player_scores').$type<PlayerScore[]>(), // JSON array of {playerId, score}
	team1PlayerMods: jsonb('team1_player_mods').$type<PlayerMods[]>(), // JSON array of {playerId, mods}
	team2PlayerMods: jsonb('team2_player_mods').$type<PlayerMods[]>(), // JSON array of {playerId, mods}
	winnerId: integer('winner_id').references(() => teams.id),
	playOrder: smallint('play_order') // index of the map in the match (0, 1, 2...)
});

// Staff
export const staff = pgTable('staff', {
	id: serial('id').primaryKey(),
	username: varchar('username', { length: 50 }).notNull(),
	profilePicture: varchar('profile_picture', { length: 256 }).notNull(),
	osuId: integer('osu_id').notNull(),
	role: staffRoleEnum('role').notNull(),
	country: varchar('country', { length: 2 }).notNull().$type<TCountryCode>(),
	tournamentId: integer('tournament_id')
		.references(() => tournaments.id, { onDelete: 'cascade' })
		.notNull()
});

// Commentators for matches
export const matchCommentators = pgTable('match_commentators', {
	id: serial('id').primaryKey(),
	matchId: integer('match_id').references(() => matches.id),
	commentatorId: integer('commentator_id').references(() => staff.id)
});

// Bans/Picks
export const bansPicks = pgTable('bans_picks', {
	id: serial('id').primaryKey(),
	matchId: integer('match_id').references(() => matches.id),
	mapId: integer('map_id').references(() => maps.mapId),
	teamId: integer('team_id').references(() => teams.id),
	type: banPickTypeEnum('type').notNull(),
	order: smallint('order')
});

// Tournament registrations
export const registrations = pgTable('registrations', {
	id: serial('id').primaryKey(),
	tournamentId: integer('tournament_id')
		.references(() => tournaments.id)
		.notNull(),
	playerId: integer('player_id')
		.references(() => players.osuId)
		.notNull(),
	teamId: integer('team_id')
		.references(() => teams.id)
		.notNull(),
	registrationDate: timestamp('registration_date').defaultNow(),
	isActive: boolean('is_active').default(true)
});
