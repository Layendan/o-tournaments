<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	let { tournament }: { tournament: InferSelectModel<typeof tournaments> } = $props();
</script>

<span class="flex flex-wrap gap-1">
	<span class="badge badge-soft badge-primary h-auto capitalize">
		{tournament.bracketType}
	</span>
	<span class="badge badge-soft badge-secondary h-auto capitalize">
		{tournament.format}v{tournament.format}
	</span>
	{#if tournament.teamSize > 1}
		<span class="badge badge-soft badge-accent h-auto">
			Team Size: {tournament.teamSize}
		</span>
	{/if}
	{#if tournament.teamsCount}
		<span class="badge badge-soft badge-accent h-auto">
			Max Teams: {tournament.teamsCount}
		</span>
	{/if}
	<span class="badge badge-soft badge-info h-auto">
		Registration End: {new Date(tournament.registrationDeadline).toLocaleString([], {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			timeZoneName: 'short'
		})}
	</span>
	<span class="badge badge-soft badge-success h-auto">
		Start Date: {new Date(tournament.startDate).toLocaleString([], {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			timeZoneName: 'short'
		})}
	</span>
	<span class="badge badge-soft badge-warning h-auto">
		End Date: {new Date(tournament.endDate).toLocaleString([], {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			timeZoneName: 'short'
		})}
	</span>
	{#if tournament.minRank || tournament.maxRank}
		<span class="badge badge-soft badge-info h-auto">
			Rank Range: {(tournament.minRank ?? 0).toLocaleString()} - {(
				tournament.maxRank ?? Infinity
			).toLocaleString()}
		</span>
	{/if}
</span>
