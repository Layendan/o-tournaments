<script lang="ts">
	import type { Session } from '@auth/sveltekit';

	import { SignIn, SignOut } from '@auth/sveltekit/components';
	import {
		faBookBookmark,
		faChartLine,
		faClock,
		faCog,
		faMagnifyingGlass,
		faPlus,
		faRightFromBracket,
		faStopwatch,
		faUser
	} from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	let { session }: { session: Session | null } = $props();
</script>

<navbar class="navbar bg-base-200/80 sticky top-0 z-50 shadow-sm backdrop-blur-lg backdrop-filter">
	<div class="navbar-center flex w-full px-4 lg:mx-auto lg:max-w-5xl 2xl:max-w-7xl">
		<div class="flex flex-1 flex-row items-center gap-4">
			<a href="/" class="transition-transform duration-75 hover:scale-110 active:scale-100">
				<img src="/logo.png" alt="Logo" class="mask mask-squircle size-10" />
			</a>
			{#if session}
				<div class="tooltip tooltip-bottom tooltip-primary" data-tip="Create New Tournament">
					<a href="/t/create" class="sm:btn btn-soft btn-primary hidden">
						<Fa icon={faPlus} />
						New
					</a>
				</div>
			{/if}
			<a href="/recent" class="md:btn btn-ghost btn-sm text-base-content hidden normal-case">
				Recent
			</a>
			<a href="/ongoing" class="md:btn btn-ghost btn-sm text-base-content hidden normal-case">
				Ongoing
			</a>
		</div>
		<div class="flex gap-2">
			<label class="sm:input input-bordered hidden md:w-auto">
				<Fa icon={faMagnifyingGlass} class="h-[1em] opacity-50" />
				<input type="text" placeholder="Search" />
			</label>
			{#if session}
				<div class="dropdown dropdown-end">
					<button tabindex="0" class="btn btn-ghost btn-circle avatar">
						<div class="mask mask-squircle w-14">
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
									<Fa icon={faUser} />
									Profile
								</a>
							</li>
						{/if}

						<div class="divider my-0"></div>

						<li><a href="/t/create"><Fa icon={faPlus} /> Create Tournament </a></li>
						<li><a href="/my-tournaments"><Fa icon={faBookBookmark} /> Your Tournaments </a></li>
						<li>
							<a href="/participating"><Fa icon={faChartLine} /> Participating Tournaments </a>
						</li>

						<div class="divider my-0"></div>

						<li><a href="/recent"><Fa icon={faClock} /> Recent Tournaments </a></li>
						<li><a href="/ongoing"><Fa icon={faStopwatch} /> Ongoing Tournaments </a></li>

						<div class="divider my-0"></div>

						<li><a href="/settings"> <Fa icon={faCog} />Settings </a></li>
						<SignOut className="[&>button]:w-full text-error">
							<li slot="submitButton">
								<div class="inline-flex"><Fa icon={faRightFromBracket} /> Sign Out</div>
							</li>
						</SignOut>
					</ul>
				</div>
			{:else}
				<SignIn provider="osu">
					<div slot="submitButton" class="btn btn-primary">Sign In</div>
				</SignIn>
			{/if}
		</div>
	</div>
</navbar>
