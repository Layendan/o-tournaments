<script lang="ts">
	import type { TCountryCode } from 'countries-list';
	import type { PageProps } from './$types';

	import { getFlagPath } from '$lib';
	import CountryRestrictions from '$lib/components/tournament/CountryRestrictions.svelte';
	import ElegibilityBanner from '$lib/components/tournament/ElegibilityBanner.svelte';
	import LinkSection from '$lib/components/tournament/LinkSection.svelte';
	import TagsSection from '$lib/components/tournament/TagsSection.svelte';
	import { faAward, faCircleXmark, faExternalLink } from '@fortawesome/free-solid-svg-icons';
	import { enhance } from '$app/forms';
	import Fa from 'svelte-fa';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.tournament.name} - Osu! Tournament Tracker</title>
	<meta name="description" content={data.tournament.shortDescription} />
	<meta name="twitter:title" content={data.tournament.name} />
	<meta name="twitter:description" content={data.tournament.shortDescription} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={data.tournament.name} />
	<meta property="og:description" content={data.tournament.shortDescription} />
	<meta property="og:url" content="https://ot.layendan.dev" />
	<meta property="og:site_name" content="Osu! Tournament Tracker" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={data.tournament.thumbnail} />
</svelte:head>

<div class="mx-4 mt-4 flex flex-col gap-4 md:mx-0">
	<img
		src={data.tournament.thumbnail}
		alt={data.tournament.name}
		class="skeleton w-full rounded-lg" />

	<h1
		class="bg-base-200/80 flex items-center justify-center rounded-lg p-3 text-3xl font-bold md:text-5xl">
		{data.tournament.name}
		{#if data.tournament.isBadged}
			<!-- mt-1 to make it look better with capitalized text -->
			<span class="badge badge-soft badge-accent mt-1 ml-2 font-semibold">
				<Fa icon={faAward} /> Badged
			</span>
		{/if}
	</h1>

	{#if data.session?.profile?.id && data.tournament.staff.find((staff) => (staff.role === 'host' || staff.role === 'admin') && staff.osuId === data.session!.profile?.id)}
		<fieldset
			class="fieldset bg-base-200/80 border-base-300 rounded-box grid-cols-2 gap-4 border p-4">
			<legend class="fieldset-legend">Admin Panel</legend>
			{#if form?.message}
				<div class="alert alert-error col-span-2 shadow-lg">
					<Fa icon={faCircleXmark} />
					<span>{form.message}</span>
				</div>
			{/if}
			<form method="POST" action="?/edit" class="w-full">
				<button type="submit" class="btn btn-warning w-full"> Edit </button>
			</form>
			<form
				method="POST"
				action="?/delete"
				class="w-full"
				onsubmit={(e) => {
					if (
						!confirm(
							'Are you sure you want to delete this tournament? This action cannot be undone.'
						)
					) {
						e.preventDefault();
					}
				}}
				use:enhance>
				<button type="submit" class="btn btn-error w-full"> Delete </button>
			</form>
		</fieldset>
	{/if}

	<TagsSection tournament={data.tournament} />

	<CountryRestrictions tournament={data.tournament} />

	<LinkSection tournament={data.tournament} />

	<p>{data.tournament.shortDescription}</p>

	{#if data.tournament.staff.length > 0}
		<ul class="list bg-base-200 rounded-box justify-center shadow-md">
			<li class="p-4 pb-2 text-2xl font-semibold tracking-wide">Staff</li>
			{#each data.tournament.staff as staff (staff.id)}
				<li class="list-row">
					<div>
						<img class="rounded-box size-10" src={staff.profilePicture} alt="profile_picture" />
					</div>
					<div class="flex items-center gap-4">
						<div>
							<div class="font-bold">{staff.username}</div>
							<div class="text-xs font-semibold uppercase opacity-60">{staff.role}</div>
						</div>
						<div
							style="background-image: url({getFlagPath(staff.country as TCountryCode)})"
							class="aspect-[15/11] h-4 rounded-sm bg-cover bg-center bg-no-repeat">
						</div>
						<a
							href="https://osu.ppy.sh/users/{staff.osuId}"
							target="_blank"
							rel="noopener noreferrer">
							<div
								class="tooltip tooltip-top sm:tooltip-right tooltip-primary"
								data-tip="View Profile">
								<Fa icon={faExternalLink} />
							</div>
						</a>
					</div>
				</li>
			{/each}
		</ul>
	{/if}

	<ElegibilityBanner profile={data.session?.profile} tournament={data.tournament} />

	{#if data.tournament.description}
		{#each data.tournament.description as paragraph (paragraph.sectionTitle)}
			<p>{paragraph.sectionTitle}</p>
			<p>{paragraph.sectionDescription}</p>
		{/each}
	{/if}
</div>
