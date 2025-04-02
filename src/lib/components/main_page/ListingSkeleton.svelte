<script lang="ts">
	import { fade } from 'svelte/transition';
</script>

<div class="card bg-base-100 shadow-sm md:max-w-72 lg:max-w-96" in:fade|global={{ duration: 200 }}>
	<figure>
		<div class="skeleton aspect-video w-full rounded-b-none md:w-72 lg:w-96"></div>
	</figure>
	<div class="card-body rounded-b-lg">
		<div class="skeleton h-5"></div>
		<div class="skeleton h-8"></div>
	</div>
</div>
