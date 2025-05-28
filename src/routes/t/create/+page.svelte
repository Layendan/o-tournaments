<script lang="ts">
	import type { TournamentDescription } from '$lib';
	import type { TCountryCode } from 'countries-list';
	import type { PageProps } from './$types';

	import { getUserDebounce, ROLE_ORDER, StaffRole } from '$lib';
	import CountryFlag from '$lib/components/tournament/CountryFlag.svelte';
	import CountryRestrictions from '$lib/components/tournament/CountryRestrictions.svelte';
	import LinkSection from '$lib/components/tournament/LinkSection.svelte';
	import TagsSection from '$lib/components/tournament/TagsSection.svelte';
	import { createState, resetCreateState } from '$lib/state.svelte';
	import { faAward, faCircleXmark, faXmark } from '@fortawesome/free-solid-svg-icons';
	import { enhance } from '$app/forms';
	import { getCountryData, getCountryDataList } from 'countries-list';
	import Fa from 'svelte-fa';
	import { fade } from 'svelte/transition';

	let { form, data }: PageProps = $props();

	// Initialize staff list with current user if not already set
	if (createState.staffList.length === 0 && data.session?.profile?.id) {
		createState.staffList = [
			{
				userId: data.session.profile.id,
				role: StaffRole.HOST,
				key: crypto.randomUUID()
			}
		];
	}

	// Derived values
	let registrationDeadlineDate: Date = $derived(
		createState.registrationDeadline ? new Date(createState.registrationDeadline + 'Z') : new Date()
	);
	let startDateDate: Date = $derived(
		createState.startDate ? new Date(createState.startDate + 'Z') : new Date()
	);
	let endDateDate: Date = $derived(
		createState.endDate ? new Date(createState.endDate + 'Z') : new Date()
	);

	let descriptionTitle: string | undefined = $state(undefined);
	let descriptionContent: string | undefined = $state(undefined);
	let descrioptonImage: string | undefined = $state(undefined);
	let descriptionList: TournamentDescription[] = $state([]);

	let osuStaffId: string | undefined = $state(undefined);
	let osuStaffRole: StaffRole = $state(StaffRole.HOST);
	let countryRestrictionsInput: string | undefined = $state(undefined);

	let isValidStaff: boolean = $derived(
		!!osuStaffId &&
			!createState.staffList.some(
				({ userId, role }) => userId.toString() == osuStaffId && role === osuStaffRole
			)
	);

	let submitButton: HTMLButtonElement | undefined;

	function isCountryCodeValid(code: string): boolean {
		return !!getCountryData(code as TCountryCode).name;
	}

	function addCountryRestriction() {
		if (countryRestrictionsInput && countryRestrictionsInput.length === 2) {
			if (
				isCountryCodeValid(countryRestrictionsInput) &&
				!createState.countryRestrictions.includes(countryRestrictionsInput as TCountryCode)
			) {
				createState.countryRestrictions.push(countryRestrictionsInput as TCountryCode);
			}
			countryRestrictionsInput = '';
		}
	}

	function addStaff() {
		if (osuStaffId && !isNaN(parseInt(osuStaffId)) && isValidStaff) {
			createState.staffList = [
				...createState.staffList,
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
	<title>Create a Tournament - Osu! Tournament Tracker</title>
	<meta name="description" content="Create a tournament to get started!" />
	<meta name="twitter:title" content="Create a Tournament" />
	<meta name="twitter:description" content="Create a tournament to get started!" />
	<meta name="twitter:card" content="summary" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Create a Tournament" />
	<meta property="og:description" content="Create a tournament to get started!" />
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

<h1 class="mt-4 mb-2 text-5xl font-bold">Create a Tournament</h1>
<p class="opacity-60"><i>Create a tournament to get started!</i></p>

<div class="divider"></div>

<form
	method="POST"
	class="flex flex-col gap-4"
	id="createTournament"
	use:enhance={() => {
		submitButton?.setAttribute('disabled', 'true');

		return async ({ result, update }) => {
			if (result.type === 'redirect' || result.type === 'success') {
				resetCreateState();
			}

			await update();
			submitButton?.removeAttribute('disabled');
		};
	}}>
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
				bind:value={createState.name} />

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
				bind:value={createState.shortDescription}></textarea>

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
				bind:value={createState.thumbnail} />

			<label class="label fieldset-label mt-2 cursor-pointer" for="isBadged">
				<input
					type="checkbox"
					id="isBadged"
					name="isBadged"
					class="checkbox checkbox-accent"
					bind:checked={createState.isBadged} />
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
				bind:value={createState.registrationDeadline} />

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
				bind:value={createState.startDate}
				min={createState.registrationDeadline
					? new Date(createState.registrationDeadline + 'Z')
							.toISOString()
							.slice(
								0,
								new Date(createState.registrationDeadline + 'Z').toISOString().lastIndexOf(':')
							)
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
				bind:value={createState.endDate}
				min={createState.startDate || createState.registrationDeadline
					? new Date((createState.startDate ?? createState.registrationDeadline!) + 'Z')
							.toISOString()
							.slice(
								0,
								new Date((createState.startDate ?? createState.registrationDeadline!) + 'Z')
									.toISOString()
									.lastIndexOf(':')
							)
					: undefined} />
		</fieldset>

		<!-- Tournament Rules -->
		<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full grow border p-4">
			<legend class="fieldset-legend text-2xl">Tournament Rules</legend>

			<label class="fieldset-label" for="minRank">Minimum Rank</label>
			<input
				type="number"
				id="minRank"
				name="minRank"
				class="input"
				min="0"
				bind:value={createState.minRank} />

			<label class="fieldset-label" for="maxRank">Maximum Rank</label>
			<input
				type="number"
				id="maxRank"
				name="maxRank"
				class="input"
				min={+(createState.minRank ?? 0) + 1}
				bind:value={createState.maxRank} />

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
			<select id="format" name="format" class="select" required bind:value={createState.format}>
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
				min={createState.format}
				bind:value={createState.teamSize}
				required />

			<label class="fieldset-label" for="teamsCount"> Max Team Amount </label>
			<input
				type="number"
				id="teamsCount"
				name="teamsCount"
				class="input"
				min="1"
				bind:value={createState.teamsCount} />

			<label class="fieldset-label" for="bracketType">
				Bracket <p class="text-error">*</p>
			</label>
			<select
				id="bracketType"
				name="bracketType"
				class="select"
				required
				bind:value={createState.bracketType}>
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
			{#if createState.countryRestrictions && createState.countryRestrictions.length > 0}
				<div class="my-2 flex w-[clamp(3rem,20rem,100%)] flex-wrap gap-2">
					{#each createState.countryRestrictions as country (country)}
						<span class="badge badge-primary badge-outline uppercase">
							<CountryFlag countryCode={country} className="h-3" />
							{country}
							<button
								type="button"
								class="link"
								onclick={() =>
									(createState.countryRestrictions = createState.countryRestrictions.filter(
										(c) => c !== country
									))}>
								<Fa icon={faXmark} class="size-4" />
							</button>
						</span>
					{/each}
				</div>
				<button
					class="btn btn-error btn-outline btn-sm w-fit"
					type="button"
					onclick={() => (createState.countryRestrictions = [])}>
					Clear All
				</button>
			{/if}
			<input
				type="hidden"
				name="countryRestriction"
				value={JSON.stringify(createState.countryRestrictions)} />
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
				bind:value={createState.discordLink} />

			<label class="fieldset-label" for="sheetLink">Sheet Link</label>
			<input
				type="url"
				id="sheetLink"
				name="sheetLink"
				class="input validator"
				maxlength="256"
				placeholder="https://docs.google.com/"
				bind:value={createState.sheetLink} />

			<label class="fieldset-label" for="forumLink">Osu Forum Link</label>
			<input
				type="url"
				id="forumLink"
				name="forumLink"
				class="input validator"
				maxlength="256"
				placeholder="https://osu.ppy.sh/"
				bind:value={createState.forumLink} />

			<label class="fieldset-label" for="twitchLink">Twitch Channel Link</label>
			<input
				type="url"
				id="twitchLink"
				name="twitchLink"
				class="input validator"
				maxlength="256"
				placeholder="https://twitch.tv/"
				bind:value={createState.twitchLink} />

			<label class="fieldset-label" for="youtubeLink">YouTube Channel Link</label>
			<input
				type="url"
				id="youtubeLink"
				name="youtubeLink"
				class="input validator"
				maxlength="256"
				placeholder="https://youtube.com/"
				bind:value={createState.youtubeLink} />
		</fieldset>
	</div>

	<div class="divider"></div>

	<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full grow border p-4">
		<legend class="fieldset-legend text-lg md:text-2xl">Descriptions</legend>
		{#each descriptionList as { sectionTitle }, i (sectionTitle)}
			<div class="flex flex-col gap-2">
				<label class="fieldset-label" for="descriptionTitle">
					Description Title <p class="text-error">*</p>
				</label>
				<input
					type="text"
					id="descriptionTitle"
					name="descriptionTitle"
					class="input validator"
					maxlength="100"
					placeholder="Description Title"
					required
					bind:value={descriptionList[i].sectionTitle} />
				<label class="fieldset-label" for="descriptionContent">
					Description Content <p class="text-error">*</p>
				</label>
				<textarea
					id="descriptionContent"
					name="descriptionContent"
					class="textarea validator"
					rows="2"
					required
					placeholder="Description Content"
					bind:value={descriptionList[i].sectionDescription}></textarea>
				<label class="fieldset-label" for="descriptionImage"> Description Image URL </label>
				<input
					type="url"
					id="descriptionImage"
					name="descriptionImage"
					class="input validator"
					maxlength="512"
					placeholder="Description Image URL"
					autocomplete="off"
					bind:value={descriptionList[i].sectionImage} />
				<button
					type="button"
					class="btn btn-error btn-outline btn-sm w-fit"
					onclick={() => {
						descriptionList = descriptionList.filter(
							({ sectionTitle: title }) => title !== sectionTitle
						);
					}}>
					Delete Section
				</button>
			</div>
		{/each}

		{#if descriptionList.length > 0}
			<div class="divider"></div>
		{/if}

		<div class="flex flex-col gap-2">
			<label class="fieldset-label" for="descriptionTitle">
				Description Title <p class="text-error">*</p>
			</label>
			<input
				type="text"
				class="input validator"
				maxlength="100"
				placeholder="Description Title"
				bind:value={descriptionTitle} />
			<label class="fieldset-label" for="descriptionContent">
				Description Content <p class="text-error">*</p>
			</label>
			<textarea
				class="textarea validator"
				rows="2"
				placeholder="Description Content"
				bind:value={descriptionContent}></textarea>
			<label class="fieldset-label" for="descriptionImage"> Description Image URL </label>
			<input
				type="url"
				class="input validator"
				maxlength="512"
				placeholder="Description Image URL"
				autocomplete="off"
				bind:value={descrioptonImage} />
			<button
				type="button"
				class="btn btn-primary btn-outline btn-sm w-fit"
				disabled={!descriptionTitle || !descriptionContent}
				onclick={() => {
					if (descriptionTitle && descriptionContent) {
						descriptionList = [
							...descriptionList,
							{
								sectionTitle: descriptionTitle,
								sectionDescription: descriptionContent,
								sectionImage: descrioptonImage || null
							}
						];
						descriptionTitle = '';
						descriptionContent = '';
						descrioptonImage = '';
					}
				}}>
				Add Section
			</button>
		</div>
		{#if descriptionList.length > 0}
			<input type="hidden" name="descriptionList" value={JSON.stringify(descriptionList)} />
		{/if}
	</fieldset>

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
			<select id="role" name="role" class="select join-item capitalize" bind:value={osuStaffRole}>
				{#each Object.values(StaffRole) as role (role)}
					<option class="capitalize" value={role}>
						{role.replaceAll('_', ' ')}
					</option>
				{/each}
			</select>
			<button
				type="button"
				class="btn btn-primary join-item"
				disabled={!isValidStaff}
				onclick={addStaff}>Add</button>
		</div>

		<!-- Staff Preview -->
		<ul class="list">
			{#each createState.staffList as { userId, role, key }, i (key)}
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
							<input
								class="select select-sm capitalize"
								value={role.replaceAll('_', ' ')}
								disabled />
						</div>
					</li>
				{:then user}
					<li class="list-row">
						<button
							type="button"
							class="btn btn-error btn-outline btn-square btn-sm my-auto"
							onclick={() => {
								createState.staffList = createState.staffList.filter((s) => s.key !== key);
							}}
							disabled={i === 0}>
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
							<select
								class="select select-sm capitalize"
								bind:value={createState.staffList[i].role}
								disabled={i === 0}>
								{#each Object.values(StaffRole) as role (role)}
									<option
										class="capitalize"
										value={role}
										disabled={createState.staffList.some(
											(s) => s.role === role && s.userId === userId
										)}>
										{role.replaceAll('_', ' ')}
									</option>
								{/each}
							</select>
						</div>
					</li>
				{:catch error}
					<li class="text-error list-row">
						<button
							type="button"
							class="btn btn-error btn-outline btn-square btn-sm my-auto"
							disabled={createState.staffList.length === 1}
							onclick={() => {
								createState.staffList = createState.staffList.filter((s) => s.key !== key);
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
			value={JSON.stringify(createState.staffList.map(({ userId, role }) => ({ userId, role })))} />
	</fieldset>
</form>

<div class="divider"></div>

<!-- Preview -->
<fieldset
	class="fieldset bg-base-200 border-base-300 rounded-box w-full grow gap-4 border p-4 text-base">
	<legend class="fieldset-legend text-lg md:text-2xl">Preview</legend>

	<img
		src={createState.thumbnail}
		alt={createState.name ?? 'Tournament Thumbnail'}
		class="skeleton min-h-40 w-full rounded-lg object-cover object-center text-[0rem]" />

	<h1
		class="bg-base-300 flex items-center justify-center rounded-lg p-3 text-3xl font-bold md:text-5xl">
		{createState.name ?? 'Tournament Name'}
		{#if createState.isBadged}
			<!-- mt-1 to make it look better with capitalized text -->
			<span class="badge badge-soft badge-accent mt-1 ml-2 font-semibold">
				<Fa icon={faAward} /> Badged
			</span>
		{/if}
	</h1>

	<TagsSection
		tournament={{
			bracketType: createState.bracketType,
			format: parseInt(createState.format),
			teamSize: createState.teamSize,
			teamsCount: createState.teamsCount,
			registrationDeadline: registrationDeadlineDate,
			startDate: startDateDate,
			endDate: endDateDate,
			minRank: createState.minRank,
			maxRank: createState.maxRank
		}} />

	<CountryRestrictions
		tournament={{
			countryRestriction: createState.countryRestrictions as TCountryCode[]
		}} />

	<LinkSection
		tournament={{
			discordLink: createState.discordLink ?? null,
			sheetLink: createState.sheetLink ?? null,
			forumLink: createState.forumLink ?? null,
			twitchLink: createState.twitchLink ?? null,
			youtubeLink: createState.youtubeLink ?? null
		}} />

	<p>{createState.shortDescription}</p>
</fieldset>

{#if form?.message}
	<div role="alert" class="alert alert-error alert-soft mt-4">
		<Fa icon={faCircleXmark} class="size-4" />
		<span>{form.message}</span>
	</div>
{/if}

<span class="mt-4 grid grid-cols-2 gap-4">
	<button class="btn btn-warning w-full" onclick={() => history.back()}> Cancel </button>
	<button
		type="submit"
		form="createTournament"
		class="btn btn-primary w-full"
		bind:this={submitButton}>
		Create Tournament
	</button>
</span>
