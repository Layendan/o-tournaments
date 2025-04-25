<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	import { getCountryData } from 'countries-list';
	import CountryFlag from './CountryFlag.svelte';

	let {
		tournament,
		displayTitle = true
	}: {
		tournament: Pick<InferSelectModel<typeof tournaments>, 'countryRestriction'>;
		displayTitle?: boolean;
	} = $props();
</script>

{#if tournament.countryRestriction?.length}
	<div>
		{#if displayTitle}
			<h3 class="mb-2 text-left font-semibold">Country Restrictions</h3>
		{/if}
		<span class="flex flex-wrap gap-1">
			{#each tournament.countryRestriction as country (country)}
				<span class="badge badge-soft badge-info">
					<CountryFlag countryCode={country} />
					{getCountryData(country).name}
				</span>
			{/each}
		</span>
	</div>
{/if}
