<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	import { getJson } from '$lib';
	import Listing from './Listing.svelte';
	import ListingSkeleton from './ListingSkeleton.svelte';

	let { title, tournamentResponse }: { title: string; tournamentResponse: Promise<Response> } =
		$props();
</script>

<div class="bg-base-200/80 container my-4 rounded-lg p-6 shadow-md">
	<h2 class="mb-6 text-2xl font-bold lg:text-5xl">{title}</h2>
	{#await getJson<InferSelectModel<typeof tournaments>[]>(tournamentResponse)}
		<ul class="grid grid-cols-1 gap-4 gap-x-2 lg:grid-cols-[repeat(auto-fill,minmax(24rem,1fr))]">
			{#each new Array(5) as _}
				<li class="mx-auto w-96 max-w-full">
					<ListingSkeleton />
				</li>
			{/each}
		</ul>
	{:then tournaments}
		<ul class="grid grid-cols-1 gap-4 gap-x-2 lg:grid-cols-[repeat(auto-fill,minmax(24rem,1fr))]">
			{#each tournaments as tournament (tournament.id)}
				<li class="mx-auto w-96 max-w-full">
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
