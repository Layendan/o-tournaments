<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	import { faDiscord, faTwitch, faYoutube } from '@fortawesome/free-brands-svg-icons';
	import { faComments, faTable } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	let { tournament }: { tournament: InferSelectModel<typeof tournaments> } = $props();
</script>

{#if tournament.forumLink || tournament.sheetLink || tournament.discordLink || tournament.twitchLink || tournament.youtubeLink}
	<div>
		<h3 class="font-semibold">Links</h3>
		<span class="mt-2 flex flex-wrap gap-1">
			{#if tournament.forumLink}
				<span class="badge badge-soft badge-primary">
					<a
						href={tournament.forumLink}
						target="_blank"
						rel="noopener noreferrer"
						class="flex items-center gap-1">
						<Fa icon={faComments} />
						Forum Link
					</a>
				</span>
			{/if}
			{#if tournament.sheetLink}
				<span class="badge badge-soft badge-primary">
					<a
						href={tournament.sheetLink}
						target="_blank"
						rel="noopener noreferrer"
						class="flex items-center gap-1">
						<Fa icon={faTable} />
						Main Sheet Link
					</a>
				</span>
			{/if}
			{#if tournament.discordLink}
				<span class="badge badge-soft badge-primary">
					<a
						href={tournament.discordLink}
						target="_blank"
						rel="noopener noreferrer"
						class="flex items-center gap-1">
						<Fa icon={faDiscord} />
						Discord Link
					</a>
				</span>
			{/if}
			{#if tournament.twitchLink}
				<span class="badge badge-soft badge-primary">
					<a
						href={tournament.twitchLink}
						target="_blank"
						rel="noopener noreferrer"
						class="flex items-center gap-1">
						<Fa icon={faTwitch} />
						Twitch Link
					</a>
				</span>
			{/if}
			{#if tournament.youtubeLink}
				<span class="badge badge-soft badge-primary">
					<a
						href={tournament.youtubeLink}
						target="_blank"
						rel="noopener noreferrer"
						class="flex items-center gap-1">
						<Fa icon={faYoutube} />
						Youtube Link
					</a>
				</span>
			{/if}
		</span>
	</div>
{/if}
