<script lang="ts">
	import type { PageProps } from './$types';

	import CountryRestrictions from '$lib/components/tournament/CountryRestrictions.svelte';
	import EligibilityBanner from '$lib/components/tournament/EligibilityBanner.svelte';
	import LinkSection from '$lib/components/tournament/LinkSection.svelte';
	import TagsSection from '$lib/components/tournament/TagsSection.svelte';
	import { faHeartCircleCheck } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.tournament.name} - Osu! Tournament Tracker</title>
	<meta name="description" content={data.tournament.shortDescription} />
	<meta name="twitter:title" content={data.tournament.name} />
	<meta name="twitter:description" content={data.tournament.shortDescription} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={data.tournament.name} />
	<meta property="og:description" content={data.tournament.shortDescription} />
	<meta property="og:url" content="https://ot.layendan.dev" />
	<meta property="og:site_name" content="Osu! Tournament Tracker" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={data.tournament.thumbnail} />
</svelte:head>

<div class="mx-4 mt-4 flex flex-col gap-4 md:mx-0">
	<img
		src={data.tournament.thumbnail}
		alt={data.tournament.name}
		loading="lazy"
		decoding="async"
		class="skeleton w-full rounded-lg" />

	<h1
		class="bg-base-200/80 flex items-center justify-center rounded-lg p-3 text-3xl font-bold md:text-5xl">
		{data.tournament.name}
		{#if data.tournament.isBadged}
			<!-- mt-1 to make it look better with capitalized text -->
			<span class="badge badge-soft badge-accent mt-1 ml-2 font-semibold">
				<Fa icon={faHeartCircleCheck} /> Badged
			</span>
		{/if}
	</h1>

	<TagsSection tournament={data.tournament} />

	<CountryRestrictions tournament={data.tournament} />

	<LinkSection tournament={data.tournament} />

	<p>{data.tournament.shortDescription}</p>

	<EligibilityBanner profile={data.session?.profile} tournament={data.tournament} />

	{#if data.tournament.description}
		{#each data.tournament.description as paragraph (paragraph.sectionTitle)}
			<p>{paragraph.sectionTitle}</p>
			<p>{paragraph.sectionDescription}</p>
		{/each}
	{/if}
</div>
