<script lang="ts">
	import type { PageProps } from './$types';

	import TournamentGrid from '$lib/components/main_page/TournamentGrid.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Osu! Tournament Tracker</title>
	<meta name="description" content="Track your osu! tournaments and performance." />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content="Osu! Tournament Tracker" />
	<meta name="twitter:description" content="Track your osu! tournaments and performance." />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Osu! Tournament Tracker" />
	<meta property="og:description" content="Track your osu! tournaments and performance." />
	<meta property="og:url" content="https://ot.layendan.dev" />
	<meta property="og:site_name" content="Osu! Tournament Tracker" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content="/logo.png" />
	<meta property="og:image:alt" content="Osu! Tournament Tracker Logo" />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="1200" />
	<meta property="og:image:secure_url" content="https://ot.layendan.dev/logo.png" />
</svelte:head>

{#if data.session && data.participatingTournaments}
	<TournamentGrid
		title="Participating Tournaments"
		tournamentResponse={data.participatingTournaments}
		profile={data.session.profile}
		href="/participating" />

	<div class="divider"></div>
{/if}

<TournamentGrid
	title="Recent Tournaments"
	tournamentResponse={data.recentTournaments}
	profile={data.session?.profile}
	href="/recent" />

<div class="divider"></div>

<TournamentGrid
	title="Ongoing Tournaments"
	tournamentResponse={data.recentlyStartedTournaments}
	profile={data.session?.profile}
	href="/ongoing" />
