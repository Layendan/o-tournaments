<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	import { faHeartCircleCheck } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import { fade } from 'svelte/transition';

	let { tournament }: { tournament: InferSelectModel<typeof tournaments> } = $props();
</script>

<div class="tooltip-content hidden md:inline-block">
	<h3 class="flex items-center gap-2 py-4 text-lg font-semibold">
		{tournament.name}
		{#if tournament.isBadged}
			<span class="badge badge-soft badge-accent font-semibold">
				<Fa icon={faHeartCircleCheck} />
			</span>
		{/if}
	</h3>
</div>
<a
	href="/t/{tournament.id}"
	class="card bg-base-100 group shadow-sm md:max-w-72 lg:max-w-96"
	in:fade|global={{ duration: 200 }}>
	<figure>
		<img
			src={tournament.thumbnail}
			alt={tournament.name}
			loading="lazy"
			decoding="async"
			class="skeleton aspect-video rounded-b-none transition-[filter] duration-200 group-hover:brightness-105" />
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
