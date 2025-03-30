<script lang="ts">
	import { faFacebook, faXTwitter, faYoutube } from '@fortawesome/free-brands-svg-icons';
	import Fa from 'svelte-fa';
</script>

<footer
	class="footer footer-horizontal footer-center bg-base-200 text-base-content mt-10 rounded p-10">
	<nav class="grid grid-flow-col gap-4">
		<a
			href="https://layendan.dev/"
			rel="noopener noreferrer"
			target="_blank"
			class="link link-hover">About us</a>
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
