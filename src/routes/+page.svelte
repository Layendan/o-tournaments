<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#if data?.posts}
	<main class="container mx-auto flex flex-col items-center justify-center gap-4">
		{#each data.posts as page}
			<div>
				<h1 class="text-xl font-bold capitalize">
					{page.title}
				</h1>
				<p>{page.body}</p>
			</div>
		{/each}
	</main>
{/if}
