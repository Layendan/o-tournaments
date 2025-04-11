<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';
	import type { PageProps } from './$types';

	import { getJson } from '$lib';
	import TournamentGrid from '$lib/components/main_page/TournamentGrid.svelte';
	import CountryRestrictions from '$lib/components/tournament/CountryRestrictions.svelte';
	import ElegibilityBanner from '$lib/components/tournament/ElegibilityBanner.svelte';
	import TagsSection from '$lib/components/tournament/TagsSection.svelte';
	import {
		faAngleRight,
		faBookBookmark,
		faGlobe,
		faHeartCircleCheck,
		faUser
	} from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import { fade } from 'svelte/transition';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Osu! Tournament Tracker</title>
	<meta name="description" content="Track your osu! tournaments and performance." />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content="Osu! Tournament Tracker" />
	<meta name="twitter:description" content="Track your osu! tournaments and performance." />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Osu! Tournament Tracker" />
	<meta property="og:description" content="Track your osu! tournaments and performance." />
	<meta property="og:url" content="https://ot.layendan.dev" />
	<meta property="og:site_name" content="Osu! Tournament Tracker" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content="/logo.png" />
	<meta property="og:image:alt" content="Osu! Tournament Tracker Logo" />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="1200" />
	<meta property="og:image:secure_url" content="https://ot.layendan.dev/logo.png" />
</svelte:head>

<div class="gap-4 not-md:block md:flex">
	<div class="flex-2">
		{#if data.session && data.participatingTournaments}
			<TournamentGrid
				title="Participating Tournaments"
				tournamentResponse={data.participatingTournaments}
				profile={data.session.profile}
				href="/participating"
				fullPageTooltip={false} />

			<div class="divider"></div>
		{/if}

		<TournamentGrid
			title="Ongoing Tournaments"
			tournamentResponse={data.recentlyStartedTournaments}
			profile={data.session?.profile}
			href="/ongoing"
			fullPageTooltip={false} />
	</div>

	<div class="divider md:hidden"></div>

	<!-- Weird top margin, but it looks better and works, don't question it -->
	<div class="mt-4.5 flex flex-1 flex-col gap-4">
		<div class="md:stats md:stats-vertical bg-base-200/80 hidden w-full rounded-lg shadow">
			<div class="stat">
				<div class="stat-figure text-primary">
					<Fa icon={faGlobe} class="text-3xl" />
				</div>
				<div class="stat-title">Tournaments</div>
				<div class="stat-value text-primary">
					{data.tournamentCount.toLocaleString([], { notation: 'compact' })}
				</div>
			</div>

			<div class="stat">
				<div class="stat-figure text-primary">
					<Fa icon={faUser} class="text-3xl" />
				</div>
				<div class="stat-title">Players</div>
				<div class="stat-value text-primary">
					{data.participantCount.toLocaleString([], { notation: 'compact' })}
				</div>
			</div>
		</div>

		{#if data.session}
			<a href="/my-tournaments" class="md:btn btn-info btn-outline hidden">
				<Fa icon={faBookBookmark} class="mt-0.5" />
				Your Tournaments
			</a>
		{/if}

		<ul class="list bg-base-200/80 rounded-box pt-2 shadow-md">
			<li class="p-4 pb-0 text-lg font-bold tracking-wide">Recent Tournaments</li>
			<li class="p-4 py-2">
				<a href="/recent" class="btn btn-sm btn-outline btn-primary">
					See all
					<!-- mt so that it looks aligned with text -->
					<Fa icon={faAngleRight} class="mt-0.5" />
				</a>
			</li>
			{#await getJson<InferSelectModel<typeof tournaments>[]>(data.recentTournaments)}
				{#each new Array(10) as _, i (i)}
					<li class="list-row" in:fade|global={{ duration: 200 }}>
						<div
							class="grid place-items-center text-4xl font-thin tabular-nums opacity-30 not-lg:md:hidden">
							{(i + 1).toString().padStart(2, '0')}
						</div>
						<div class="grid place-items-center">
							<div class="rounded-box skeleton aspect-square size-10"></div>
						</div>
						<div class="list-col-grow">
							<div class="skeleton h-4 w-1/3"></div>
							<div class="skeleton mt-2 h-10 w-full"></div>
						</div>
					</li>
				{/each}
			{:then tournaments}
				{#each tournaments as tournament, i (tournament.id)}
					<li class="tooltip tooltip-top md:tooltip-left">
						<div class="tooltip-content flex flex-col gap-2 p-4">
							<img
								src={tournament.thumbnail}
								alt={tournament.name}
								class="skeleton max-h-24 w-full rounded-lg object-cover object-center" />
							<h3 class="flex items-center gap-2 text-lg font-semibold">
								{tournament.name}
								{#if tournament.isBadged}
									<span class="badge badge-soft badge-accent font-semibold">
										<Fa icon={faHeartCircleCheck} />
									</span>
								{/if}
							</h3>
							<TagsSection {tournament} />
							<CountryRestrictions {tournament} displayTitle={false} />
							<ElegibilityBanner profile={data.session?.profile} {tournament} showReasons={false} />
						</div>
						<a
							href="/t/{tournament.id}"
							class="list-row hocus:bg-base-300/80 transition-colors duration-200"
							in:fade|global={{ duration: 200 }}>
							<div
								class="grid place-items-center text-4xl font-thin tabular-nums opacity-30 not-lg:md:hidden">
								{(i + 1).toString().padStart(2, '0')}
							</div>
							<div class="grid place-items-center">
								<img
									src={tournament.thumbnail}
									class="rounded-box size-10 object-cover object-center"
									alt={tournament.name} />
							</div>
							<div class="list-col-grow">
								<div class="font-bold">
									{tournament.name}
									{#if tournament.isBadged}
										<span class="badge badge-sm badge-soft badge-accent font-semibold">
											<Fa icon={faHeartCircleCheck} />
										</span>
									{/if}
								</div>
								<p class="line-clamp-2 text-sm opacity-60">
									{tournament.shortDescription}
								</p>
							</div>
						</a>
					</li>
				{:else}
					<li class="m-4">No tournaments found.</li>
				{/each}
			{:catch error}
				<li class="list-row">
					Error loading tournaments: {error.message}
				</li>
			{/await}
		</ul>
	</div>
</div>
