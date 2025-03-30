import type { User } from 'osu-api-v2-js';

import { SvelteKitAuth } from '@auth/sveltekit';
import Osu from '@auth/sveltekit/providers/osu';
import { AUTH_SECRET, OSU_CLIENT_ID, OSU_CLIENT_SECRET } from '$env/static/private';

declare module '@auth/sveltekit' {
	interface Session {
		profile?: Profile;
	}
}

type Profile = {
	id: string;
	username: string;
	avatar_url: string;
	country_code: string;
	cover?: string;
	is_restricted?: boolean;
	global_rank?: number;
	pp?: number;
};

export const { handle, signIn, signOut } = SvelteKitAuth({
	providers: [Osu({ clientId: OSU_CLIENT_ID, clientSecret: OSU_CLIENT_SECRET })],
	secret: AUTH_SECRET,
	trustHost: true,
	callbacks: {
		jwt({ token, user, profile }) {
			if (user) token.user = user;
			if (profile)
				token.profile = {
					id: profile.id,
					username: profile.username,
					avatar_url: profile.avatar_url,
					country_code: profile.country_code,
					cover: profile.cover,
					is_restricted: profile.is_restricted,
					global_rank: (profile as unknown as User.WithCountryCoverGroupsTeamStatisticsrulesets)
						.statistics_rulesets?.osu?.global_rank,
					pp: (profile as unknown as User.WithCountryCoverGroupsTeamStatisticsrulesets)
						.statistics_rulesets?.osu?.pp
				};
			return token;
		},
		session({ session, token }) {
			if (session.user) session.profile = token.profile as Profile;
			return session;
		}
	}
});
