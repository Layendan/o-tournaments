<script lang="ts">
	import { fade } from 'svelte/transition';
</script>

<div class="card bg-base-100 max-w-96 shadow-sm" in:fade|global={{ duration: 200 }}>
	<figure>
		<div class="skeleton aspect-video h-56"></div>
	</figure>
	<div class="card-body rounded-b-lg">
		<div class="skeleton h-5"></div>
		<div class="skeleton h-8"></div>
	</div>
</div>
