<script lang="ts">
	import { SignIn, SignOut } from '@auth/sveltekit/components';
	import Fa from 'svelte-fa';
	import { faExternalLink } from '@fortawesome/free-solid-svg-icons';
	import type { Session } from '@auth/sveltekit';

	export let session: Session | null;

	console.log(session?.profile);
</script>

<navbar class="navbar bg-base-200/80 sticky top-0 px-4 shadow-sm backdrop-blur-lg">
	<div class="flex-1">
		<a href="/" class="btn btn-ghost text-xl">o!tournaments</a>
	</div>
	<div class="flex gap-2">
		<input type="text" placeholder="Search" class="input input-bordered w-24 md:w-auto" />
		{#if session}
			<div class="dropdown dropdown-end">
				<button class="btn btn-ghost btn-circle avatar">
					<div class="w-14 rounded-full">
						<img alt="avatar" src={session.user?.image} />
					</div>
				</button>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<ul
					tabindex="0"
					class="menu menu-sm dropdown-content bg-base-200 rounded-box z-1 mt-3 w-52 p-2 shadow">
					{#if session.profile}
						<li>
							<a
								href="https://osu.ppy.sh/users/{session.profile.id}"
								rel="noopener noreferrer"
								target="_blank">
								Profile
								<Fa icon={faExternalLink} />
							</a>
						</li>
					{/if}
					<li><a href="/settings">Settings</a></li>
					<SignOut className="[&>button]:w-full">
						<li slot="submitButton"><div>Sign Out</div></li>
					</SignOut>
				</ul>
			</div>
		{:else}
			<SignIn provider="osu">
				<div slot="submitButton" class="btn btn-primary">Sign In</div>
			</SignIn>
		{/if}
	</div>
</navbar>
