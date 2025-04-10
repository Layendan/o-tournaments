<script lang="ts">
	import '../app.css';
	import '../nprogress.css';

	import type { LayoutProps } from './$types';

	import Footer from '$lib/components/Footer.svelte';
	import Navbar from '$lib/components/Navbar.svelte';
	import { navigating } from '$app/state';
	import NProgress from 'nprogress';

	let { children, data }: LayoutProps = $props();

	NProgress.configure({
		minimum: 0.16,
		showSpinner: false
	});

	$effect(() => {
		if (navigating.to) NProgress.start();
		else NProgress.done();
	});
</script>

<Navbar session={data.session} />

<main class="mx-auto w-full overflow-visible md:max-w-3xl lg:max-w-5xl 2xl:max-w-7xl">
	{@render children()}
</main>

<Footer />
