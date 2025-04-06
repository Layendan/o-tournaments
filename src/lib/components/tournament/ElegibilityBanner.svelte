<script lang="ts">
	import type { tournaments } from '$lib/server/db/schema';
	import type { TCountryCode } from 'countries-list';
	import type { InferSelectModel } from 'drizzle-orm';

	import { faCheckCircle, faXmarkCircle } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	let {
		profile,
		tournament,
		showReasons = true
	}: {
		profile?: {
			global_rank: number;
			country_code: TCountryCode;
			is_restricted: boolean;
		};
		tournament: InferSelectModel<typeof tournaments>;
		showReasons?: boolean;
	} = $props();

	const rankValid = $derived(
		(profile?.global_rank ?? -1) >= Math.max((tournament.minRank ?? 0) - tournament.graceRank, 0) &&
			(profile?.global_rank ?? -1) <= (tournament.maxRank ?? Infinity) + tournament.graceRank
	);

	const countryValid = $derived(
		!tournament.countryRestriction?.length ||
			tournament.countryRestriction?.includes((profile?.country_code ?? '') as TCountryCode)
	);

	const accountValid = $derived(rankValid && countryValid && !(profile?.is_restricted ?? false));
</script>

<div
	role="alert"
	class="alert {accountValid ? 'alert-success' : 'alert-error'} alert-soft shadow-lg">
	<Fa icon={accountValid ? faCheckCircle : faXmarkCircle} class="size-6 flex-shrink-0" />
	{#if accountValid}
		<h3 class="font-bold">You are eligible to participate in this tournament!</h3>
	{:else}
		<div>
			<h3 class="font-bold">You are not eligible to participate in this tournament.</h3>
			{#if profile}
				{#if showReasons}
					<ul class="ml-8 list-disc text-sm">
						{#if !rankValid}
							<li>
								You are not within the rank range of
								{(tournament.minRank ?? 0).toLocaleString()} - {(
									tournament.maxRank ?? Infinity
								).toLocaleString()}
								{#if profile.global_rank}
									<i>(Your rank: {profile.global_rank.toLocaleString()})</i>
								{/if}
							</li>
						{/if}
						{#if !countryValid}
							<li>
								This tournament is restricted to the following countries:
								{tournament.countryRestriction?.join(', ')}
								{#if profile.country_code}
									<i>(Your country: {profile.country_code})</i>
								{/if}
							</li>
						{/if}
						{#if profile.is_restricted}
							<li>Your account is restricted</li>
						{/if}
					</ul>
					<div class="text-xs">
						<i>Sign out and sign back in to refresh your profile data</i>
					</div>
				{/if}
			{:else}
				<i>Log in to see if you are eligible</i>
			{/if}
		</div>
	{/if}
</div>
