<script lang="ts">
	import type { TCountryCode } from 'countries-list';

	import { faHeartCircleCheck, faX } from '@fortawesome/free-solid-svg-icons';
	import { getFlagPath } from '$lib';
	import { getCountryData, getCountryDataList } from 'countries-list';
	import Fa from 'svelte-fa';

	let startDate: Date = $state(new Date());
	let registrationDeadline: Date = $state(new Date());

	let countryRestrictions: string[] = $state([]);
	let countryRestrictionsInput: string | undefined = $state(undefined);

	let minRank: string | undefined = $state(undefined);
	let format: string = $state('1');
	let teamSize: number = $state(1);
	let teamSizeMin: number = $derived(Math.max(parseInt(format), teamSize));

	function addCountryRestriction() {
		if (countryRestrictionsInput && countryRestrictionsInput.length === 2) {
			if (
				getCountryData(countryRestrictionsInput as TCountryCode).name &&
				!countryRestrictions.includes(countryRestrictionsInput)
			) {
				countryRestrictions = [...countryRestrictions, countryRestrictionsInput];
			}
			countryRestrictionsInput = '';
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

<form method="POST" class="flex flex-col gap-4">
	<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
		<legend class="fieldset-legend text-2xl">Tournament Details</legend>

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
			required />

		<label class="fieldset-label" for="shortDescription">
			Short Description <p class="text-error">*</p>
		</label>
		<textarea
			id="shortDescription"
			name="shortDescription"
			class="textarea validator"
			rows="2"
			maxlength="255"
			required
			placeholder="Short Description"></textarea>

		<label class="fieldset-label" for="thumbnail">
			Thumbnail URL <p class="text-error">*</p>
		</label>
		<input
			type="url"
			id="thumbnail"
			name="thumbnail"
			class="input validator"
			maxlength="511"
			required
			placeholder="URL" />

		<label class="label mt-2 cursor-pointer" for="isBadged">
			<input type="checkbox" id="isBadged" name="isBadged" class="checkbox checkbox-accent" />
			<span class="label-text text-end">
				<span class="badge badge-accent badge-soft">
					<Fa icon={faHeartCircleCheck} /> Badged
				</span>
			</span>
		</label>

		<div class="divider"></div>

		<label class="fieldset-label" for="registrationDeadline">
			Registration Deadline <i>(local time)</i>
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
			Start Date <i>(local time)</i>
			<p class="text-error">*</p>
		</label>
		<input
			type="datetime-local"
			id="startDate"
			name="startDate"
			class="input validator"
			required
			bind:value={startDate}
			min={registrationDeadline ? new Date(registrationDeadline).toISOString() : undefined} />

		<label class="fieldset-label" for="endDate">
			End Date <i>(local time)</i>
			<p class="text-error">*</p>
		</label>
		<input
			type="datetime-local"
			id="endDate"
			name="endDate"
			class="input validator"
			required
			min={startDate ? new Date(startDate).toISOString() : undefined} />
	</fieldset>

	<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
		<legend class="fieldset-legend text-2xl">Tournament Rules</legend>

		<label class="fieldset-label" for="minRank">Minimum Rank</label>
		<input type="number" id="minRank" name="minRank" class="input" min="0" bind:value={minRank} />

		<label class="fieldset-label" for="maxRank">Maximum Rank</label>
		<input type="number" id="maxRank" name="maxRank" class="input" min={+(minRank ?? 0) + 1} />

		<label class="fieldset-label" for="graceRank">
			Rank Grace Range <p class="text-error">*</p>
		</label>
		<input type="number" id="graceRank" name="graceRank" class="input" required min="0" value="0" />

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
			min={teamSizeMin}
			bind:value={teamSize}
			required />

		<label class="fieldset-label" for="teamsCount"> Max Team Amount </label>
		<input type="number" id="teamsCount" name="teamsCount" class="input" min="1" />

		<label class="fieldset-label" for="bracketType">
			Bracket <p class="text-error">*</p>
		</label>
		<select id="bracketType" name="bracketType" class="select" required>
			<option value="single elimination">Single Elimination</option>
			<option value="double elimination">Double Elimination</option>
			<option value="swiss">Swiss</option>
			<option value="round robin">Round Robin</option>
			<option value="GSL">GSL</option>
			<option value="group stage">Group Stage</option>
		</select>

		<div class="divider"></div>

		<label class="fieldset-label" for="countryRestrictionsVisible">Country Restrictions</label>
		<div class="join w-[clamp(3rem,20rem,100%)]">
			<input
				id="countryRestrictionsVisible"
				name="countryRestrictionsVisible"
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
		{#if countryRestrictions && countryRestrictions.length > 0}
			<div class="my-2 flex w-[clamp(3rem,20rem,100%)] flex-wrap gap-2">
				{#each countryRestrictions as country (country)}
					<span class="badge badge-primary badge-outline uppercase">
						<div
							style="background-image: url({getFlagPath(country as TCountryCode)})"
							class="aspect-[15/11] h-3 rounded-sm bg-cover bg-center bg-no-repeat">
						</div>
						{country}
						<button
							type="button"
							class="link"
							onclick={() =>
								(countryRestrictions = countryRestrictions.filter((c) => c !== country))}>
							<Fa icon={faX} class="size-1.5" />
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
		<!-- Add a hidden input field to submit the countryRestrictions array -->
		<input type="hidden" name="countryRestriction" value={JSON.stringify(countryRestrictions)} />
	</fieldset>

	<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
		<legend class="fieldset-legend text-2xl">Social Links</legend>

		<label class="fieldset-label" for="discordLink">Discord Server Link</label>
		<input
			type="url"
			id="discordLink"
			name="discordLink"
			class="input"
			maxlength="255"
			placeholder="https://discord.gg/" />

		<label class="fieldset-label" for="sheetLink">Sheet Link</label>
		<input
			type="url"
			id="sheetLink"
			name="sheetLink"
			class="input"
			maxlength="255"
			placeholder="https://docs.google.com/" />

		<label class="fieldset-label" for="forumLink">Osu Forum Link</label>
		<input
			type="url"
			id="forumLink"
			name="forumLink"
			class="input"
			maxlength="255"
			placeholder="https://osu.ppy.sh/" />

		<label class="fieldset-label" for="twitchLink">Twitch Channel Link</label>
		<input
			type="url"
			id="twitchLink"
			name="twitchLink"
			class="input"
			maxlength="255"
			placeholder="https://twitch.tv/" />

		<label class="fieldset-label" for="youtubeLink">YouTube Channel Link</label>
		<input
			type="url"
			id="youtubeLink"
			name="youtubeLink"
			class="input"
			maxlength="255"
			placeholder="https://youtube.com/" />
	</fieldset>

	<button type="submit" class="btn btn-primary mt-4">Create Tournament</button>
</form>
