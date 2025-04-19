// See https://svelte.dev/docs/kit/types#app.d.ts

import type { Profile } from './hooks.server';

// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

declare module '@fortawesome/pro-solid-svg-icons/index.es' {
	export * from '@fortawesome/pro-solid-svg-icons';
}

declare module '@auth/sveltekit' {
	interface Session {
		profile?: Profile;
	}
}

declare global {
	namespace App {
		interface Error {
			details?: string | unknown;
		}
	}
}

export {};
