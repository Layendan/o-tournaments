<script lang="ts">
	import type { TCountryCode } from 'countries-list';

	import { getFlagPath } from '$lib';
	import { getCountryData } from 'countries-list';

	let { countryCode, className }: { countryCode: TCountryCode; className?: string } = $props();
</script>

<div
	style="background-image: url({getFlagPath(countryCode)})"
	class="aspect-[15/11] h-4 rounded-sm bg-cover bg-center bg-no-repeat {className} tooltip font-normal capitalize"
	data-tip={getCountryData(countryCode)?.name ?? countryCode}>
</div>
