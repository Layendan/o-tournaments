<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	import { getJson } from '$lib';
	import Listing from './Listing.svelte';
	import ListingSkeleton from './ListingSkeleton.svelte';

	let { title, tournamentResponse }: { title: string; tournamentResponse: Promise<Response> } =
		$props();

	const skeletonSize = 4;
</script>

<div class="bg-base-200/80 my-4 w-full rounded-lg p-6 shadow-md">
	<h2 class="mb-6 text-2xl font-bold md:text-3xl lg:text-5xl">{title}</h2>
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
				<li class="tooltip even:tooltip-left odd:tooltip-right mx-auto">
					<Listing {tournament} />
				</li>
			{:else}
				<p class="ml-4">No tournaments found.</p>
			{/each}
		</ul>
	{:catch error}
		<p class="ml-4">Error loading tournaments: {error.message}</p>
	{/await}
</div>
