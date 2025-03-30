<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#if data.session}
	<p>Welcome, {data.session.user?.name}!</p>
	<p>Global Rank: {data.session.profile?.global_rank}</p>
	<p>Performance Points: {data.session.profile?.pp}pp</p>
	<div class="avatar">
		<img src={data.session.user?.image} alt="User Avatar" />
	</div>
{:else}
	<p>Please log in to access your account.</p>
{/if}

{#await data.recentTournaments}
	<p>Loading recent tournaments...</p>
{:then tournaments}
	<ul>
		{#each tournaments as tournament (tournament.id)}
			<a href="/t/{tournament.id}" class="link">{tournament.name}</a>
		{:else}
			<p>No tournaments found.</p>
		{/each}
	</ul>
{:catch error}
	<p>Error loading tournaments: {error.message}</p>
{/await}

{#await data.recentlyStartedTournaments}
	<p>Loading your tournaments...</p>
{:then userTournaments}
	<ul>
		{#each userTournaments as tournament (tournament.id)}
			<a href="/t/{tournament.id}" class="link">{tournament.name}</a>
		{:else}
			<p>No tournaments found.</p>
		{/each}
	</ul>
{:catch error}
	<p>Error loading your tournaments: {error.message}</p>
{/await}
