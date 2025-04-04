<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	let { tournament }: { tournament: InferSelectModel<typeof tournaments> } = $props();
</script>

<span class="flex flex-wrap gap-1">
	<span class="badge badge-soft badge-primary capitalize">
		{tournament.bracketType}
	</span>
	<span class="badge badge-soft badge-secondary capitalize">
		{tournament.format}v{tournament.format}
	</span>
	{#if tournament.teamSize > 1}
		<span class="badge badge-soft badge-accent">
			Team Size: {tournament.teamSize}
		</span>
	{/if}
	<span class="badge badge-soft badge-success">
		Start Date: {new Date(tournament.startDate).toLocaleString([], {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		})}
	</span>
	<span class="badge badge-soft badge-warning">
		End Date: {new Date(tournament.endDate).toLocaleString([], {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		})}
	</span>
	{#if tournament.minRank || tournament.maxRank}
		<span class="badge badge-soft badge-info">
			Rank Range: {(tournament.minRank ?? 0).toLocaleString()} - {(
				tournament.maxRank ?? Infinity
			).toLocaleString()}
		</span>
	{/if}
</span>
