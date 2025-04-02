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

<main class="mx-4 max-w-4xl lg:mx-auto lg:max-w-5xl">
	{@render children()}
</main>

<Footer />
