<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	import { getFlagPath } from '$lib';
	import { getCountryData } from 'countries-list';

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
					<div
						style="background-image: url({getFlagPath(country)})"
						class="aspect-[15/11] h-4 rounded-sm bg-cover bg-center bg-no-repeat">
					</div>
					{getCountryData(country).name}
				</span>
			{/each}
		</span>
	</div>
{/if}
