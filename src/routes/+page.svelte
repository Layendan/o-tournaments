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
