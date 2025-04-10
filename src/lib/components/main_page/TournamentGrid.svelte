<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { TCountryCode } from 'countries-list';
	import type { InferSelectModel } from 'drizzle-orm';

	import { getJson } from '$lib';
	import { faAngleRight } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import Listing from './Listing.svelte';
	import ListingSkeleton from './ListingSkeleton.svelte';

	let {
		title,
		tournamentResponse,
		profile,
		skeletonSize = 4,
		href,
		fullPageTooltip = true
	}: {
		title: string;
		tournamentResponse: Promise<Response>;
		profile?: {
			global_rank: number;
			country_code: TCountryCode;
			is_restricted: boolean;
		};
		skeletonSize?: number;
		href?: string;
		fullPageTooltip?: boolean;
	} = $props();
</script>

<div class="bg-base-200/80 my-4 w-full rounded-lg p-6 shadow-md">
	<span class="mb-6 flex items-center justify-between gap-4">
		<h2 class="text-2xl font-bold sm:text-3xl lg:text-5xl">{title}</h2>
		{#if href}
			<a {href} class="btn btn-primary btn-outline">
				See all
				<!-- mt so that it looks aligned with text -->
				<Fa icon={faAngleRight} class="mt-0.5" />
			</a>
		{/if}
	</span>
	{#await getJson<InferSelectModel<typeof tournaments>[]>(tournamentResponse)}
		<ul class="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))]">
			{#each new Array(skeletonSize) as _, i (i)}
				<li class="w-full">
					<ListingSkeleton />
				</li>
			{/each}
		</ul>
	{:then tournaments}
		<ul class="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))]">
			{#each tournaments as tournament (tournament.id)}
				<li
					class="sm:tooltip w-full
					{fullPageTooltip
						? 'sm:even:tooltip-left sm:odd:tooltip-right lg:nth-[3n]:tooltip-left lg:not-nth-[3n]:tooltip-right 2xl:nth-[4n]:tooltip-left 2xl:not-nth-[4n]:tooltip-right'
						: 'max-md:even:tooltip-left max-md:odd:tooltip-right md:tooltip-right'}">
					<Listing {tournament} {profile} />
				</li>
			{:else}
				<li class="ml-4">No tournaments found.</li>
			{/each}
		</ul>
	{:catch error}
		<p class="ml-4">Error loading tournaments: {error.message}</p>
	{/await}
</div>
