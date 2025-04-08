<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { InferSelectModel } from 'drizzle-orm';

	import { faDiscord, faTwitch, faYoutube } from '@fortawesome/free-brands-svg-icons';
	import { faComments, faTable } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	type TTournament = Pick<
		InferSelectModel<typeof tournaments>,
		'forumLink' | 'sheetLink' | 'discordLink' | 'twitchLink' | 'youtubeLink'
	>;

	let { tournament }: { tournament: TTournament } = $props();
</script>

{#if tournament.forumLink || tournament.sheetLink || tournament.discordLink || tournament.twitchLink || tournament.youtubeLink}
	<div>
		<h3 class="text-left font-semibold">Links</h3>
		<span class="mt-2 flex flex-wrap gap-1">
			{#if tournament.forumLink}
				<span class="badge badge-soft badge-primary">
					<a
						href={tournament.forumLink}
						target="_blank"
						rel="noopener noreferrer"
						class="flex items-center gap-1">
						<Fa icon={faComments} />
						Forum Page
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
						Main Sheet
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
						Discord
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
						Twitch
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
