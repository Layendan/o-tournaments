<script lang="ts">
	import type { staff, tournaments } from '$lib/server/db/schema';
	import type { TCountryCode } from 'countries-list';
	import type { InferSelectModel } from 'drizzle-orm';
	import type { PageProps } from './$types';

	import { getUserDebounce, ROLE_ORDER } from '$lib';
	import CountryFlag from '$lib/components/tournament/CountryFlag.svelte';
	import CountryRestrictions from '$lib/components/tournament/CountryRestrictions.svelte';
	import LinkSection from '$lib/components/tournament/LinkSection.svelte';
	import TagsSection from '$lib/components/tournament/TagsSection.svelte';
	import { faAward, faCircleXmark, faXmark } from '@fortawesome/free-solid-svg-icons';
	import { enhance } from '$app/forms';
	import { getCountryData, getCountryDataList } from 'countries-list';
	import Fa from 'svelte-fa';
	import { fade } from 'svelte/transition';

	let { form, data }: PageProps = $props();

	let name: string = $state(data.tournament.name);
	let shortDescription: string = $state(data.tournament.shortDescription);
	let thumbnail: string = $state(data.tournament.thumbnail);
	let isBadged: boolean = $state(data.tournament.isBadged ?? false);

	let registrationDeadline: string = $state(
		new Date(data.tournament.registrationDeadline)
			.toISOString()
			.slice(0, new Date(data.tournament.registrationDeadline).toISOString().lastIndexOf(':'))
	);
	let registrationDeadlineDate: Date = $derived(new Date(registrationDeadline + 'Z'));
	let startDate: string = $state(
		new Date(data.tournament.startDate)
			.toISOString()
			.slice(0, new Date(data.tournament.startDate).toISOString().lastIndexOf(':'))
	);
	let startDateDate: Date = $derived(new Date(startDate + 'Z'));
	let endDate: string = $state(
		new Date(data.tournament.endDate)
			.toISOString()
			.slice(0, new Date(data.tournament.endDate).toISOString().lastIndexOf(':'))
	);
	let endDateDate: Date = $derived(new Date(endDate + 'Z'));

	let minRank: number | null = $state(data.tournament.minRank);
	let maxRank: number | null = $state(data.tournament.maxRank);
	let format: string = $state(data.tournament.format.toString());
	let teamSize: number = $state(data.tournament.teamSize);
	let teamsCount: string | undefined = $state(data.tournament.teamsCount?.toString());

	let bracketType: InferSelectModel<typeof tournaments>['bracketType'] = $state(
		data.tournament.bracketType
	);

	let countryRestrictions: TCountryCode[] = $state(data.tournament.countryRestriction ?? []);
	let countryRestrictionsInput: string | undefined = $state(undefined);

	let discordLink: string | null = $state(data.tournament.discordLink);
	let sheetLink: string | null = $state(data.tournament.sheetLink);
	let forumLink: string | null = $state(data.tournament.forumLink);
	let twitchLink: string | null = $state(data.tournament.twitchLink);
	let youtubeLink: string | null = $state(data.tournament.youtubeLink);

	let osuStaffId: string | undefined = $state(undefined);
	let osuStaffRole: InferSelectModel<typeof staff>['role'] = $state('host');
	let staffList: { userId: number; role: InferSelectModel<typeof staff>['role']; key: string }[] =
		$state(
			data.tournament.staff
				.map(({ osuId, role }) => ({
					userId: osuId,
					role,
					key: crypto.randomUUID()
				}))
				.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role])
		);
	let isValidStaff: boolean = $derived(
		!!osuStaffId &&
			!staffList.some(
				({ userId, role }) => userId.toString() == osuStaffId && role === osuStaffRole
			)
	);

	function isCountryCodeValid(code: string): boolean {
		return !!getCountryData(code as TCountryCode).name;
	}

	function addCountryRestriction() {
		if (countryRestrictionsInput && countryRestrictionsInput.length === 2) {
			if (
				isCountryCodeValid(countryRestrictionsInput) &&
				!countryRestrictions.includes(countryRestrictionsInput as TCountryCode)
			) {
				countryRestrictions = [...countryRestrictions, countryRestrictionsInput as TCountryCode];
			}
			countryRestrictionsInput = '';
		}
	}

	function addStaff() {
		if (osuStaffId && !isNaN(parseInt(osuStaffId)) && isValidStaff) {
			staffList = [
				...staffList,
				{
					userId: parseInt(osuStaffId),
					role: osuStaffRole,
					key: crypto.randomUUID()
				}
			].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
			osuStaffId = '';
			document.getElementById('userId')?.focus();
		}
	}
</script>

<svelte:head>
	<title>Edit {data.tournament.name} - Osu! Tournament Tracker</title>
	<meta name="description" content="Edit {data.tournament.name}" />
	<meta name="twitter:title" content="Edit {data.tournament.name}" />
	<meta name="twitter:description" content="Edit {data.tournament.name}" />
	<meta name="twitter:card" content="summary" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Edit {data.tournament.name}" />
	<meta property="og:description" content="Edit {data.tournament.name}" />
	<meta property="og:url" content="https://ot.layendan.dev/t/create" />
	<meta property="og:site_name" content="Osu! Tournament Tracker" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content="/logo.png" />
	<meta property="og:image:alt" content="Osu! Tournament Tracker Logo" />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="1200" />
	<meta property="og:image:secure_url" content="https://ot.layendan.dev/logo.png" />
</svelte:head>

<h1 class="mt-4 mb-2 text-5xl font-bold">Edit {data.tournament.name}</h1>
<p class="opacity-60"><i>Change the information of {data.tournament.name}</i></p>

<div class="divider"></div>

<form method="POST" class="flex flex-col gap-4" id="editTournament" use:enhance>
	<div class="flex w-full gap-4 not-md:flex-col">
		<!-- Tournament Details -->
		<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full grow border p-4">
			<legend class="fieldset-legend text-lg whitespace-nowrap md:text-2xl">
				Tournament Details
			</legend>

			<label class="fieldset-label" for="name">
				Tournament Name <p class="text-error">*</p>
			</label>
			<input
				type="text"
				id="name"
				name="name"
				class="input validator"
				maxlength="100"
				placeholder="Tournament Name"
				required
				bind:value={name} />

			<label class="fieldset-label" for="shortDescription">
				Short Description <p class="text-error">*</p>
			</label>
			<textarea
				id="shortDescription"
				name="shortDescription"
				class="textarea validator"
				rows="2"
				maxlength="256"
				required
				placeholder="Short Description"
				bind:value={shortDescription}></textarea>

			<label class="fieldset-label" for="thumbnail">
				Thumbnail URL <p class="text-error">*</p>
			</label>
			<input
				type="url"
				id="thumbnail"
				name="thumbnail"
				class="input validator"
				maxlength="512"
				required
				placeholder="Thumbnail URL"
				autocomplete="off"
				bind:value={thumbnail} />

			<label class="label fieldset-label mt-2 cursor-pointer" for="isBadged">
				<input
					type="checkbox"
					id="isBadged"
					name="isBadged"
					class="checkbox checkbox-accent"
					bind:checked={isBadged} />
				<span class="label-text text-end">
					<span class="badge badge-accent badge-soft">
						<Fa icon={faAward} /> Badged
					</span>
				</span>
			</label>

			<div class="divider"></div>

			<!-- Dates -->
			<label class="fieldset-label" for="registrationDeadline">
				Registration Deadline <i>(UTC)</i>
				<p class="text-error">*</p>
			</label>
			<input
				type="datetime-local"
				id="registrationDeadline"
				name="registrationDeadline"
				class="input validator"
				required
				bind:value={registrationDeadline} />

			<label class="fieldset-label" for="startDate">
				Start Date <i>(UTC)</i>
				<p class="text-error">*</p>
			</label>
			<input
				type="datetime-local"
				id="startDate"
				name="startDate"
				class="input validator"
				required
				bind:value={startDate}
				min={registrationDeadline
					? new Date(registrationDeadline + 'Z')
							.toISOString()
							.slice(0, new Date(registrationDeadline + 'Z').toISOString().lastIndexOf(':'))
					: undefined} />

			<label class="fieldset-label" for="endDate">
				End Date <i>(UTC)</i>
				<p class="text-error">*</p>
			</label>
			<input
				type="datetime-local"
				id="endDate"
				name="endDate"
				class="input validator"
				required
				bind:value={endDate}
				min={startDate || registrationDeadline
					? new Date((startDate ?? registrationDeadline!) + 'Z')
							.toISOString()
							.slice(
								0,
								new Date((startDate ?? registrationDeadline!) + 'Z').toISOString().lastIndexOf(':')
							)
					: undefined} />
		</fieldset>

		<!-- Tournament Rules -->
		<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full grow border p-4">
			<legend class="fieldset-legend text-2xl">Tournament Rules</legend>

			<label class="fieldset-label" for="minRank">Minimum Rank</label>
			<input type="number" id="minRank" name="minRank" class="input" min="0" bind:value={minRank} />

			<label class="fieldset-label" for="maxRank">Maximum Rank</label>
			<input
				type="number"
				id="maxRank"
				name="maxRank"
				class="input"
				min={+(minRank ?? 0) + 1}
				bind:value={maxRank} />

			<label class="fieldset-label" for="graceRank">
				Rank Grace Range <p class="text-error">*</p>
			</label>
			<input
				type="number"
				id="graceRank"
				name="graceRank"
				class="input"
				required
				min="0"
				value="0" />

			<div class="divider"></div>

			<label class="fieldset-label" for="format">
				Format <p class="text-error">*</p>
			</label>
			<select id="format" name="format" class="select" required bind:value={format}>
				<option value="1">1v1</option>
				<option value="2">2v2</option>
				<option value="3">3v3</option>
				<option value="4">4v4</option>
				<option value="5">5v5</option>
				<option value="6">6v6</option>
			</select>

			<label class="fieldset-label" for="teamSize">
				Team Size <p class="text-error">*</p>
			</label>
			<input
				type="number"
				id="teamSize"
				name="teamSize"
				class="input"
				min={format}
				bind:value={teamSize}
				required />

			<label class="fieldset-label" for="teamsCount"> Max Team Amount </label>
			<input
				type="number"
				id="teamsCount"
				name="teamsCount"
				class="input"
				min="1"
				bind:value={teamsCount} />

			<label class="fieldset-label" for="bracketType">
				Bracket <p class="text-error">*</p>
			</label>
			<select id="bracketType" name="bracketType" class="select" required bind:value={bracketType}>
				<option value="single elimination">Single Elimination</option>
				<option value="double elimination">Double Elimination</option>
				<option value="swiss">Swiss</option>
				<option value="round robin">Round Robin</option>
				<option value="GSL">GSL</option>
				<option value="group stage">Group Stage</option>
			</select>

			<div class="divider"></div>

			<!-- Country Restrictions -->
			<label class="fieldset-label" for="countryRestrictionsVisible">Country Restrictions</label>
			<div class="join w-[clamp(3rem,20rem,100%)]">
				<input
					id="countryRestrictionsVisible"
					class="input join-item"
					list="countryRestrictionsList"
					type="text"
					bind:value={countryRestrictionsInput}
					onkeydown={(e) => {
						if (e.key === 'Enter') {
							e.preventDefault();
							addCountryRestriction();
						}
					}} />
				<datalist id="countryRestrictionsList">
					{#each getCountryDataList().toSorted( (a, b) => (a.name > b.name ? 1 : -1) ) as { name, iso2 } (iso2)}
						<option value={iso2}>{name}</option>
					{/each}
				</datalist>
				<button type="button" class="btn btn-primary join-item" onclick={addCountryRestriction}>
					Add
				</button>
			</div>

			<!-- Country Restrictions Preview -->
			{#if countryRestrictions && countryRestrictions.length > 0}
				<div class="my-2 flex w-[clamp(3rem,20rem,100%)] flex-wrap gap-2">
					{#each countryRestrictions as country (country)}
						<span class="badge badge-primary badge-outline uppercase">
							<CountryFlag countryCode={country} className="h-3" />
							{country}
							<button
								type="button"
								class="link"
								onclick={() =>
									(countryRestrictions = countryRestrictions.filter((c) => c !== country))}>
								<Fa icon={faXmark} class="size-4" />
							</button>
						</span>
					{/each}
				</div>
				<button
					class="btn btn-error btn-outline btn-sm w-fit"
					type="button"
					onclick={() => (countryRestrictions = [])}>
					Clear All
				</button>
			{/if}
			<input type="hidden" name="countryRestriction" value={JSON.stringify(countryRestrictions)} />
		</fieldset>

		<!-- External Links -->
		<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full grow border p-4">
			<legend class="fieldset-legend text-2xl">Social Links</legend>

			<label class="fieldset-label" for="discordLink">Discord Server Link</label>
			<input
				type="url"
				id="discordLink"
				name="discordLink"
				class="input validator"
				maxlength="256"
				placeholder="https://discord.gg/"
				bind:value={discordLink} />

			<label class="fieldset-label" for="sheetLink">Sheet Link</label>
			<input
				type="url"
				id="sheetLink"
				name="sheetLink"
				class="input validator"
				maxlength="256"
				placeholder="https://docs.google.com/"
				bind:value={sheetLink} />

			<label class="fieldset-label" for="forumLink">Osu Forum Link</label>
			<input
				type="url"
				id="forumLink"
				name="forumLink"
				class="input validator"
				maxlength="256"
				placeholder="https://osu.ppy.sh/"
				bind:value={forumLink} />

			<label class="fieldset-label" for="twitchLink">Twitch Channel Link</label>
			<input
				type="url"
				id="twitchLink"
				name="twitchLink"
				class="input validator"
				maxlength="256"
				placeholder="https://twitch.tv/"
				bind:value={twitchLink} />

			<label class="fieldset-label" for="youtubeLink">YouTube Channel Link</label>
			<input
				type="url"
				id="youtubeLink"
				name="youtubeLink"
				class="input validator"
				maxlength="256"
				placeholder="https://youtube.com/"
				bind:value={youtubeLink} />
		</fieldset>
	</div>

	<div class="divider"></div>

	<!-- Staff Roles -->
	<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full grow border p-4">
		<legend class="fieldset-legend text-lg md:text-2xl">Add Staff</legend>

		<label class="fieldset-label" for="userId">
			User ID <p class="text-error">*</p>
		</label>
		<div class="join w-full">
			<input
				type="number"
				id="userId"
				class="input join-item w-full"
				min="1"
				placeholder="Enter user ID"
				title="Enter user ID"
				bind:value={osuStaffId}
				onkeydown={(e) => {
					if (e.key === 'Enter') {
						e.preventDefault();
						addStaff();
					}
				}} />
			<select id="role" name="role" class="select join-item" bind:value={osuStaffRole}>
				<option value="host">Host</option>
				<option value="admin">Admin</option>
				<option value="referee">Referee</option>
				<option value="mappool_selector">Mappool Selector</option>
				<option value="streamer">Streamer</option>
				<option value="commentator">Commentator</option>
			</select>
			<button
				type="button"
				class="btn btn-primary join-item"
				disabled={!isValidStaff}
				onclick={addStaff}>Add</button>
		</div>

		<!-- Staff Preview -->
		<ul class="list">
			{#each staffList as { userId, role, key }, i (key)}
				{#await getUserDebounce(userId)}
					<li class="list-row" in:fade|global={{ duration: 200 }}>
						<button class="btn btn-error btn-outline btn-square btn-sm my-auto" disabled>
							<Fa icon={faXmark} class="size-4" />
						</button>
						<div class="grid place-items-center">
							<div class="rounded-box skeleton aspect-square size-10"></div>
						</div>
						<div class="list-col-grow">
							<div class="skeleton h-7 w-1/3"></div>
							<input class="select select-sm capitalize" value={role} disabled />
						</div>
					</li>
				{:then user}
					<li class="list-row">
						<button
							type="button"
							class="btn btn-error btn-outline btn-square btn-sm my-auto"
							onclick={() => {
								staffList = staffList.filter((s) => s.key !== key);
							}}>
							<Fa icon={faXmark} class="size-4" />
						</button>
						<a
							href="https://osu.ppy.sh/users/{user.id}"
							target="_blank"
							rel="noopener noreferrer"
							class="grid place-items-center">
							<img
								src={user.avatar_url}
								class="rounded-box size-10 object-cover object-center"
								alt={user.username}
								in:fade|global={{ duration: 200 }} />
						</a>
						<div class="list-col-grow">
							<h2
								class="flex flex-row items-center gap-1 text-lg font-bold"
								in:fade|global={{ duration: 200 }}>
								<a
									href="https://osu.ppy.sh/users/{user.id}"
									target="_blank"
									rel="noopener noreferrer">
									{user.username}
								</a>
								<p class="hidden text-xs font-normal sm:block">({user.id})</p>
								<CountryFlag countryCode={user.country_code as TCountryCode} />
							</h2>
							<select class="select select-sm capitalize" bind:value={staffList[i].role}>
								<option
									value="host"
									disabled={staffList.some((s) => s.role === 'host' && s.userId === userId)}>
									Host
								</option>
								<option
									value="admin"
									disabled={staffList.some((s) => s.role === 'admin' && s.userId === userId)}>
									Admin
								</option>
								<option
									value="referee"
									disabled={staffList.some((s) => s.role === 'referee' && s.userId === userId)}>
									Referee
								</option>
								<option
									value="mappool_selector"
									disabled={staffList.some(
										(s) => s.role === 'mappool_selector' && s.userId === userId
									)}>
									Mappool Selector
								</option>
								<option
									value="streamer"
									disabled={staffList.some((s) => s.role === 'streamer' && s.userId === userId)}>
									Streamer
								</option>
								<option
									value="commentator"
									disabled={staffList.some((s) => s.role === 'commentator' && s.userId === userId)}>
									Commentator
								</option>
							</select>
						</div>
					</li>
				{:catch error}
					<li class="text-error list-row">
						<button
							type="button"
							class="btn btn-error btn-outline btn-square btn-sm my-auto"
							onclick={() => {
								staffList = staffList.filter((s) => s.key !== key);
							}}>
							<Fa icon={faXmark} class="size-4" />
						</button>
						<p class="flex flex-row items-center gap-1">
							Error loading user {userId} - <i>{error.message}</i>
						</p>
					</li>
				{/await}
			{/each}
		</ul>

		<input
			type="hidden"
			name="staffList"
			value={JSON.stringify(staffList.map(({ userId, role }) => ({ userId, role })))} />
	</fieldset>
</form>

<div class="divider"></div>

<!-- Preview -->
<fieldset
	class="fieldset bg-base-200 border-base-300 rounded-box w-full grow gap-4 border p-4 text-base">
	<legend class="fieldset-legend text-lg md:text-2xl">Preview</legend>

	<img
		src={thumbnail}
		alt={name ?? 'Tournament Thumbnail'}
		class="skeleton min-h-40 w-full rounded-lg object-cover object-center text-[0rem]" />

	<h1
		class="bg-base-300 flex items-center justify-center rounded-lg p-3 text-3xl font-bold md:text-5xl">
		{name ?? 'Tournament Name'}
		{#if isBadged}
			<!-- mt-1 to make it look better with capitalized text -->
			<span class="badge badge-soft badge-accent mt-1 ml-2 font-semibold">
				<Fa icon={faAward} /> Badged
			</span>
		{/if}
	</h1>

	<TagsSection
		tournament={{
			bracketType,
			format: parseInt(format),
			teamSize,
			teamsCount: teamsCount ? parseInt(teamsCount) : null,
			registrationDeadline: registrationDeadlineDate,
			startDate: startDateDate,
			endDate: endDateDate,
			minRank: minRank,
			maxRank: maxRank
		}} />

	<CountryRestrictions
		tournament={{
			countryRestriction: countryRestrictions as TCountryCode[]
		}} />

	<LinkSection
		tournament={{
			discordLink: discordLink ?? null,
			sheetLink: sheetLink ?? null,
			forumLink: forumLink ?? null,
			twitchLink: twitchLink ?? null,
			youtubeLink: youtubeLink ?? null
		}} />

	<p>{shortDescription}</p>
</fieldset>

{#if form?.message}
	<div role="alert" class="alert alert-error alert-soft mt-4">
		<Fa icon={faCircleXmark} class="size-4" />
		<span>{form.message}</span>
	</div>
{/if}

<span class="mt-4 grid grid-cols-2 gap-4">
	<a href="/t/{data.tournament.id}" class="btn btn-warning w-full"> Cancel </a>
	<button type="submit" form="editTournament" class="btn btn-primary w-full"> Save Changes </button>
</span>
