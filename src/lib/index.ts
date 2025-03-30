import type { TCountryCode } from 'countries-list';

// https://dev.to/jorik/country-code-to-flag-emoji-a21
export function getFlagEmoji(countryCode: TCountryCode): string {
	return [...countryCode.toUpperCase()]
		.map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
		.reduce((a, b) => `${a}${b}`);
}
