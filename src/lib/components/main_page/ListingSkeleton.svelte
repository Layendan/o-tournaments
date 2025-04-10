<script lang="ts">
	import { fade } from 'svelte/transition';
</script>

<div
	class="card bg-base-100 h-full w-full shadow-sm sm:min-w-72"
	in:fade|global={{ duration: 200 }}>
	<figure>
		<div class="skeleton aspect-video w-full rounded-b-none object-cover object-center"></div>
	</figure>
	<div class="card-body w-full rounded-b-lg">
		<div class="skeleton card-title h-7"></div>
		<div class="skeleton h-24"></div>
	</div>
</div>
