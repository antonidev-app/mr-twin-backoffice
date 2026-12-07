<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { RETURN_STATUS_LABELS } from '$lib/api/returns';
	import Pagination from '$lib/components/Pagination.svelte';
	import ReturnCard from '$lib/components/ReturnCard.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function show(status: string, pageNumber?: number) {
		const params = new SvelteURLSearchParams();
		if (status) params.set('status', status);
		if (pageNumber) params.set('page', String(pageNumber));
		goto(resolve(`/returns?${params.toString()}`));
	}
</script>

<svelte:head>
	<title>Retur — Mr. Twin Admin</title>
</svelte:head>

<div class="px-8 py-8">
	<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 class="mb-1 text-2xl font-semibold tracking-tight text-zinc-900">Retur</h1>
			<p class="text-sm text-zinc-500">{data.returns.meta.total} pengajuan</p>
		</div>
		<select
			aria-label="Status retur"
			value={data.filters.status ?? ''}
			onchange={(e) => show(e.currentTarget.value)}
			class="field w-auto"
		>
			<option value="">Semua status</option>
			{#each Object.entries(RETURN_STATUS_LABELS) as [value, label] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</div>

	{#if data.returns.data.length === 0}
		<p class="text-sm text-zinc-500">Belum ada pengajuan retur.</p>
	{:else}
		<div class="space-y-4">
			{#each data.returns.data as entry (entry.id)}
				<ReturnCard initial={entry} />
			{/each}
		</div>

		<Pagination
			meta={data.returns.meta}
			onNavigate={(page) => show(data.filters.status ?? '', page)}
		/>
	{/if}
</div>
