<script lang="ts">
	import type { PageProps } from './$types';

	import EligibilityBanner from '$lib/components/tournament/EligibilityBanner.svelte';
	import { getFlagEmoji } from '$lib/index';
	import { faHeartCircleCheck } from '@fortawesome/free-solid-svg-icons';
	import { getCountryData } from 'countries-list';
	import Fa from 'svelte-fa';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.tournament.name} - Osu! Tournament Tracker</title>
	<meta name="description" content={data.tournament.shortDescription} />
	<meta name="twitter:title" content={data.tournament.name} />
	<meta name="twitter:description" content={data.tournament.shortDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={data.tournament.name} />
	<meta property="og:description" content={data.tournament.shortDescription} />
	<meta property="og:url" content="https://ot.layendan.dev" />
	<meta property="og:site_name" content="Osu! Tournament Tracker" />
	<meta property="og:locale" content="en_US" />
	{#if !!data.tournament.description?.[0]?.sectionImage}
		<meta property="og:image" content={data.tournament.description[0].sectionImage} />
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
		<meta name="twitter:card" content="summary_large_image" />
	{/if}
</svelte:head>

<div class="mx-4 flex flex-col gap-4">
	<h1 class="text-3xl font-bold">
		{data.tournament.name}
		{#if data.tournament.isBadged}
			<span class="badge badge-ghost badge-accent font-semibold">
				<Fa icon={faHeartCircleCheck} /> Badged
			</span>
		{/if}
	</h1>

	<span class="flex flex-wrap gap-1">
		<span class="badge badge-soft badge-primary capitalize">
			{data.tournament.bracketType}
		</span>
		<span class="badge badge-soft badge-secondary capitalize">
			{data.tournament.format}
		</span>
		{#if data.tournament.format === 'team-based'}
			<span class="badge badge-soft badge-accent">
				{data.tournament.teamSize}v{data.tournament.teamSize}
			</span>
		{/if}
		<span class="badge badge-soft badge-success">
			Start Date: {new Date(data.tournament.startDate).toLocaleString()}
		</span>
		<span class="badge badge-soft badge-warning">
			End Date: {new Date(data.tournament.endDate).toLocaleString()}
		</span>
		{#if data.tournament.minRank || data.tournament.maxRank}
			<span class="badge badge-soft badge-info">
				Rank Range: {(data.tournament.minRank ?? 0).toLocaleString()} - {(
					data.tournament.maxRank ?? Infinity
				).toLocaleString()}
			</span>
		{/if}
	</span>

	{#if data.tournament.countryRestriction?.length}
		<div>
			<h3 class="font-semibold">Country Restriction</h3>
			<span class="mt-2 flex flex-wrap gap-1">
				{#each data.tournament.countryRestriction as country (country)}
					<span class="badge badge-soft badge-info">
						{getFlagEmoji(country)}
						{getCountryData(country).name}
					</span>
				{/each}
			</span>
		</div>
	{/if}

	<p>{data.tournament.shortDescription}</p>

	<EligibilityBanner profile={data.session?.profile} tournament={data.tournament} />

	{#if data.tournament.description}
		{#each data.tournament.description as paragraph (paragraph.sectionTitle)}
			<p>{paragraph.sectionTitle}</p>
			<p>{paragraph.sectionDescription}</p>
		{/each}
	{/if}
</div>
