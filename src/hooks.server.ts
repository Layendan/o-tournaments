import { SvelteKitAuth } from '@auth/sveltekit';
import Osu, { type OsuProfile } from '@auth/sveltekit/providers/osu';
import { AUTH_SECRET, OSU_CLIENT_ID, OSU_CLIENT_SECRET } from '$env/static/private';

declare module '@auth/sveltekit' {
	interface Session {
		profile?: OsuProfile;
	}
}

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
					is_restricted: profile.is_restricted
				};
			return token;
		},
		session({ session, token }) {
			if (session.user) session.profile = token.profile as OsuProfile;
			return session;
		}
	}
});
