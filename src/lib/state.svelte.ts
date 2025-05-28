import type { StaffRole } from '$lib';
import type { tournaments } from '$lib/server/db/schema';
import type { TCountryCode } from 'countries-list';
import type { InferSelectModel } from 'drizzle-orm';

export interface TournamentFormState {
	name?: string;
	shortDescription?: string;
	thumbnail?: string;
	isBadged: boolean;
	registrationDeadline?: string;
	startDate?: string;
	endDate?: string;
	minRank: number | null;
	maxRank: number | null;
	format: string;
	teamSize: number;
	teamsCount: number | null;
	bracketType: InferSelectModel<typeof tournaments>['bracketType'];
	countryRestrictions: TCountryCode[];
	discordLink?: string;
	sheetLink?: string;
	forumLink?: string;
	twitchLink?: string;
	youtubeLink?: string;
	staffList: { userId: number; role: StaffRole; key: string }[];
}

export const createState = $state<TournamentFormState>({
	name: undefined,
	shortDescription: undefined,
	thumbnail: undefined,
	isBadged: false,
	registrationDeadline: undefined,
	startDate: undefined,
	endDate: undefined,
	minRank: null,
	maxRank: null,
	format: '1',
	teamSize: 1,
	teamsCount: null,
	bracketType: 'single elimination',
	countryRestrictions: [],
	discordLink: undefined,
	sheetLink: undefined,
	forumLink: undefined,
	twitchLink: undefined,
	youtubeLink: undefined,
	staffList: []
});

export function resetCreateState() {
	createState.name = undefined;
	createState.shortDescription = undefined;
	createState.thumbnail = undefined;
	createState.isBadged = false;
	createState.registrationDeadline = undefined;
	createState.startDate = undefined;
	createState.endDate = undefined;
	createState.minRank = null;
	createState.maxRank = null;
	createState.format = '1';
	createState.teamSize = 1;
	createState.teamsCount = null;
	createState.bracketType = 'single elimination';
	createState.countryRestrictions = [];
	createState.discordLink = undefined;
	createState.sheetLink = undefined;
	createState.forumLink = undefined;
	createState.twitchLink = undefined;
	createState.youtubeLink = undefined;
	createState.staffList = [];
}
