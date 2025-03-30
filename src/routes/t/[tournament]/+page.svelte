<script lang="ts">
	import type { TCountryCode } from 'countries-list';
	import type { PageProps } from './$types';

	import { getFlagEmoji } from '$lib/index';
	import {
		faCheckCircle,
		faHeartCircleCheck,
		faXmarkCircle
	} from '@fortawesome/free-solid-svg-icons';
	import { getCountryData } from 'countries-list';
	import Fa from 'svelte-fa';

	let { data }: PageProps = $props();

	const rankValid = $derived(
		(data.session?.profile?.global_rank ?? -1) >= (data.tournament.minRank ?? 0) &&
			(data.session?.profile?.global_rank ?? -1) <= (data.tournament.maxRank ?? Infinity)
	);

	const countryValid = $derived(
		!data.tournament.countryRestriction?.length ||
			data.tournament.countryRestriction?.includes(
				(data.session?.profile?.country_code ?? '') as TCountryCode
			)
	);

	const accountValid = $derived(
		rankValid && countryValid && !(data.session?.profile?.is_restricted ?? false)
	);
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
				{data.tournament.teamsSize}v{data.tournament.teamsSize}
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

	<div
		role="alert"
		class="alert {accountValid ? 'alert-success' : 'alert-error'} alert-soft shadow-lg">
		<Fa icon={accountValid ? faCheckCircle : faXmarkCircle} class="h-6 w-6 flex-shrink-0" />
		{#if accountValid}
			<h3 class="font-bold">You are eligible to participate in this tournament!</h3>
		{:else}
			<div>
				<h3 class="font-bold">You are not eligible to participate in this tournament.</h3>
				{#if data.session}
					<ul class="ml-8 list-disc text-sm">
						{#if !rankValid}
							<li>
								You are not within the rank range of
								{(data.tournament.minRank ?? 0).toLocaleString()} - {(
									data.tournament.maxRank ?? Infinity
								).toLocaleString()}
								{#if data.session?.profile?.global_rank}
									<i>(Your rank: {data.session.profile.global_rank.toLocaleString()})</i>
								{/if}
							</li>
						{/if}
						{#if !countryValid}
							<li>
								This tournament is restricted to the following countries:
								{data.tournament.countryRestriction?.join(', ')}
								{#if data.session?.profile?.country_code}
									<i>(Your country: {data.session.profile.country_code})</i>
								{/if}
							</li>
						{/if}
						{#if data.session?.profile?.is_restricted}
							<li>Your account is restricted</li>
						{/if}
					</ul>
					<div class="text-xs">
						<i>Sign out and sign back in to refresh your profile data</i>
					</div>
				{:else}
					<i>Log in to see if you are eligible</i>
				{/if}
			</div>
		{/if}
	</div>

	{#if data.tournament.description}
		{#each data.tournament.description as paragraph (paragraph.sectionTitle)}
			<p>{paragraph.sectionTitle}</p>
			<p>{paragraph.sectionDescription}</p>
		{/each}
	{/if}
</div>
