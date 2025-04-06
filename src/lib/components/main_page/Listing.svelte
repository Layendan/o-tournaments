<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { TCountryCode } from 'countries-list';
	import type { InferSelectModel } from 'drizzle-orm';

	import { faHeartCircleCheck } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import { fade } from 'svelte/transition';
	import CountryRestrictions from '../tournament/CountryRestrictions.svelte';
	import ElegibilityBanner from '../tournament/ElegibilityBanner.svelte';
	import TagsSection from '../tournament/TagsSection.svelte';

	let {
		tournament,
		profile
	}: {
		tournament: InferSelectModel<typeof tournaments>;
		profile?: {
			global_rank: number;
			country_code: TCountryCode;
			is_restricted: boolean;
		};
	} = $props();
</script>

<div class="tooltip-content hidden flex-col gap-2 p-4 md:flex">
	<img
		src={tournament.thumbnail}
		alt={tournament.name}
		loading="lazy"
		decoding="async"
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
	<ElegibilityBanner {profile} {tournament} showReasons={false} />
</div>
<a
	href="/t/{tournament.id}"
	class="card bg-base-100 group h-full shadow-sm md:max-w-72 lg:max-w-96"
	in:fade|global={{ duration: 200 }}>
	<figure>
		<img
			src={tournament.thumbnail}
			alt={tournament.name}
			loading="lazy"
			decoding="async"
			class="skeleton aspect-video rounded-b-none object-cover object-center transition-[filter] duration-200 group-hover:brightness-105" />
	</figure>
	<div class="card-body group-hocus:bg-base-300 rounded-b-lg transition-colors duration-200">
		<h2 class="card-title">
			{tournament.name}
			{#if tournament.isBadged}
				<span class="badge badge-soft badge-accent font-semibold">
					<Fa icon={faHeartCircleCheck} />
				</span>
			{/if}
		</h2>
		<p>
			{tournament.shortDescription}
		</p>
	</div>
</a>
