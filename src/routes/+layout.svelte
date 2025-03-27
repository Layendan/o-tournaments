<script lang="ts">
	import '../app.css';
	import Fa from 'svelte-fa';
	import { faXTwitter, faYoutube, faFacebook } from '@fortawesome/free-brands-svg-icons';

	let { children } = $props();
</script>

<navbar class="navbar bg-base-100/80 sticky top-0 px-4 shadow-sm backdrop-blur-lg">
	<div class="flex-1">
		<a href="/" class="btn btn-ghost text-xl">o!tournaments</a>
	</div>
	<div class="flex gap-2">
		<input type="text" placeholder="Search" class="input input-bordered w-24 md:w-auto" />
		<div class="dropdown dropdown-end">
			<button class="btn btn-ghost btn-circle avatar">
				<div class="w-10 rounded-full">
					<img
						alt="Tailwind CSS Navbar component"
						src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
					/>
				</div>
			</button>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<ul
				tabindex="0"
				class="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
			>
				<li>
					<a href="/" class="justify-between">
						Profile
						<span class="badge">New</span>
					</a>
				</li>
				<li><a href="/settings">Settings</a></li>
				<li><a href="/">Logout</a></li>
			</ul>
		</div>
	</div>
</navbar>

{@render children()}

<footer
	class="footer footer-horizontal footer-center bg-base-200 text-base-content mt-10 rounded p-10"
>
	<nav class="grid grid-flow-col gap-4">
		<a
			href="https://layendan.dev/"
			rel="noopener noreferrer"
			target="_blank"
			class="link link-hover">About us</a
		>
		<a href="/" class="link link-hover">Contact</a>
		<a href="/" class="link link-hover">Jobs</a>
		<a href="/" class="link link-hover">Press kit</a>
	</nav>
	<nav>
		<div class="grid grid-flow-col gap-4">
			<a href="/" aria-label="Twitter">
				<Fa icon={faXTwitter} class="h-6! w-6!" />
			</a>
			<a href="/" aria-label="YouTube">
				<Fa icon={faYoutube} class="h-6! w-6!" />
			</a>
			<a href="/" aria-label="Facebook">
				<Fa icon={faFacebook} class="h-6! w-6!" />
			</a>
		</div>
	</nav>
	<aside>
		<p>Copyright © {new Date().getFullYear()} - All right reserved by Layendan</p>
	</aside>
</footer>
