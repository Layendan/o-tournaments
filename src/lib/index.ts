import type { TCountryCode } from 'countries-list';
import type { User } from 'osu-api-v2-js';

export enum StaffRole {
	HOST = 'host',
	ADMIN = 'admin',
	REFEREE = 'referee',
	MAPPOOL_SELECTOR = 'mappool_selector',
	GFX = 'gfx',
	TESTER = 'tester',
	SHEETER = 'sheeter',
	STREAMER = 'streamer',
	COMMENTATOR = 'commentator'
}

export const ROLE_ORDER = Object.fromEntries(
	Object.values(StaffRole).map((role, index) => [role, index])
);

export type TournamentDescription = {
	sectionTitle: string;
	sectionDescription: string;
	sectionImage: string | null;
};

/**
 * Converts a country code to the corresponding flag image path
 * @param countryCode ISO 3166-1 alpha-2 country code (e.g., "AU", "GB")
 * @returns Path to the flag SVG image
 */
export function getFlagPath(countryCode: TCountryCode): string {
	if (!countryCode || countryCode.length !== 2) {
		throw new Error('Country code must be a 2-letter ISO code');
	}

	const code = countryCode.toUpperCase();

	const firstLetter = 0x1f1e6 + (code.charCodeAt(0) - 65);
	const secondLetter = 0x1f1e6 + (code.charCodeAt(1) - 65);

	const firstHex = firstLetter.toString(16).toLowerCase();
	const secondHex = secondLetter.toString(16).toLowerCase();

	return `https://osu.ppy.sh/assets/images/flags/${firstHex}-${secondHex}.svg`;
}

/**
 * Abstracts the process of fetching JSON data from a response
 *
 * @param response The response promise to fetch JSON data from
 * @returns Parsed JSON data
 */
export async function getJson<T>(response: Promise<Response>): Promise<T> {
	const res = await response;
	if (res.ok) {
		return res.json();
	} else {
		throw new Error(`Error: ${res.status} ${res.statusText}`);
	}
}

const userFetchQueue: Set<number> = new Set();
let userFetchTimer: NodeJS.Timeout | null = null;
const userResolvers = new Map<
	number,
	{
		resolve: (value: User.WithCountryCoverGroupsTeamStatisticsrulesets) => void;
		reject: (error: Error) => void;
	}[]
>();

export async function getUserDebounce(
	id: number
): Promise<User.WithCountryCoverGroupsTeamStatisticsrulesets> {
	return new Promise((resolve, reject) => {
		if (!(typeof id === 'number')) {
			return reject(new Error('Invalid user ID'));
		}

		userFetchQueue.add(id);

		if (userFetchTimer) {
			clearTimeout(userFetchTimer);
		}

		userFetchTimer = setTimeout(async () => {
			try {
				const idsToFetch = Array.from(userFetchQueue);

				userFetchQueue.clear();

				const response = await fetch('/api/get-users', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(idsToFetch)
				});

				if (!response.ok) {
					throw new Error(`Error: ${response.status} ${response.statusText}`);
				}

				const users: Record<number, User.WithCountryCoverGroupsTeamStatisticsrulesets> =
					await response.json();

				for (const userId of idsToFetch) {
					const resolver = userResolvers.get(userId);
					if (resolver) {
						resolver.forEach(({ resolve }) => resolve(users[userId]));
						userResolvers.delete(userId);
					}
				}
			} catch (error) {
				for (const userId of userFetchQueue) {
					const resolver = userResolvers.get(userId);
					if (resolver) {
						resolver.forEach(({ reject }) => reject(error as Error));
						userResolvers.delete(userId);
					}
				}
			}
		}, 500); // 500ms debounce time

		userResolvers.set(id, [
			...(userResolvers.get(id) || []),
			{
				resolve,
				reject
			}
		]);
	});
}
