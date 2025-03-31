<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Osu! Tournament Tracker</title>
	<meta name="description" content="Track your osu! tournaments and performance." />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Osu! Tournament Tracker" />
	<meta name="twitter:description" content="Track your osu! tournaments and performance." />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Osu! Tournament Tracker" />
	<meta property="og:description" content="Track your osu! tournaments and performance." />
	<meta property="og:url" content="https://ot.layendan.dev" />
	<meta property="og:site_name" content="Osu! Tournament Tracker" />
	<meta property="og:locale" content="en_US" />
</svelte:head>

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
	{#await tournaments.json() then tournaments}
		<ul>
			{#each tournaments as tournament (tournament.id)}
				<a href="/t/{tournament.id}" class="link">{tournament.name}</a>
			{:else}
				<p>No tournaments found.</p>
			{/each}
		</ul>
	{:catch error}
		<p>Error parsing tournaments: {error.message}</p>
	{/await}
{:catch error}
	<p>Error loading tournaments: {error.message}</p>
{/await}

{#await data.recentlyStartedTournaments}
	<p>Loading ongoing tournaments...</p>
{:then tournaments}
	{#await tournaments.json() then tournaments}
		<ul>
			{#each tournaments as tournament (tournament.id)}
				<a href="/t/{tournament.id}" class="link">{tournament.name}</a>
			{:else}
				<p>No tournaments found.</p>
			{/each}
		</ul>
	{:catch error}
		<p>Error parsing tournaments: {error.message}</p>
	{/await}
{:catch error}
	<p>Error loading tournaments: {error.message}</p>
{/await}

{#if data.session && data.userTournaments}
	{#await data.userTournaments}
		<p>Loading your tournaments...</p>
	{:then userTournaments}
		{#await userTournaments.json() then userTournaments}
			<ul>
				{#each userTournaments as tournament (tournament.id)}
					<a href="/t/{tournament.id}" class="link">{tournament.name}</a>
				{:else}
					<p>No tournaments found.</p>
				{/each}
			</ul>
		{:catch error}
			<p>Error parsing your tournaments: {error.message}</p>
		{/await}
	{:catch error}
		<p>Error loading your tournaments: {error.message}</p>
	{/await}
{/if}
