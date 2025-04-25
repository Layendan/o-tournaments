import type { TCountryCode } from 'countries-list';

export const ROLE_ORDER = {
	host: 0,
	admin: 1,
	referee: 2,
	mappool_selector: 3,
	streamer: 4,
	commentator: 5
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
