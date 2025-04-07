<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { TCountryCode } from 'countries-list';
	import type { InferSelectModel } from 'drizzle-orm';

	import { faAngleRight } from '@fortawesome/free-solid-svg-icons';
	import { getJson } from '$lib';
	import Fa from 'svelte-fa';
	import Listing from './Listing.svelte';
	import ListingSkeleton from './ListingSkeleton.svelte';

	let {
		title,
		tournamentResponse,
		profile,
		skeletonSize = 6,
		href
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
	} = $props();
</script>

<div class="bg-base-200/80 my-4 w-full rounded-lg p-6 shadow-md">
	<span class="mb-6 flex items-end gap-4">
		<h2 class="text-2xl font-bold md:text-3xl lg:text-5xl">{title}</h2>
		{#if href}
			<a {href} class="btn btn-primary btn-outline">
				See all
				<!-- mt so that it looks aligned with text -->
				<Fa icon={faAngleRight} class="mt-0.5" />
			</a>
		{/if}
	</span>
	{#await getJson<InferSelectModel<typeof tournaments>[]>(tournamentResponse)}
		<ul
			class="grid grid-cols-1 gap-4 gap-x-2 md:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(24rem,1fr))]">
			{#each new Array(skeletonSize) as _, i (i)}
				<li class="mx-auto w-full md:w-auto">
					<ListingSkeleton />
				</li>
			{/each}
		</ul>
	{:then tournaments}
		<ul
			class="grid grid-cols-1 gap-4 gap-x-2 md:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(24rem,1fr))]">
			{#each tournaments as tournament (tournament.id)}
				<li
					class="tooltip max-2xl:even:tooltip-left max-2xl:odd:tooltip-right 2xl:nth-[3n]:tooltip-left 2xl:not-nth-[3n]:tooltip-right mx-auto">
					<Listing {tournament} {profile} />
				</li>
			{:else}
				<p class="ml-4">No tournaments found.</p>
			{/each}
		</ul>
	{:catch error}
		<p class="ml-4">Error loading tournaments: {error.message}</p>
	{/await}
</div>
