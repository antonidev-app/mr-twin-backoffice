<script lang="ts">
	import { resolve } from '$app/paths';
	import { RETURN_REASON_LABELS, RETURN_STATUS_LABELS } from '$lib/api/returns';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { formatDate, formatPrice } from '$lib/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const columns = [
		{ key: 'number', label: 'No. Retur' },
		{ key: 'order', label: 'Pesanan' },
		{ key: 'reason', label: 'Alasan' },
		{ key: 'refund', label: 'Dana' },
		{ key: 'status', label: 'Status' },
		{ key: 'date', label: 'Tanggal' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Retur — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader title="Retur" subtitle="{data.returns.meta.total} pengajuan" />

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari no. retur, no. order, atau customer..."
			aria-label="Cari retur"
			class="field flex-1 basis-56"
		/>
		<select name="status" aria-label="Status retur" class="field w-auto">
			<option value="">Semua status</option>
			{#each Object.entries(RETURN_STATUS_LABELS) as [value, label] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</FilterBar>

	<DataTable {columns} rows={data.returns.data} empty="Tidak ada pengajuan retur.">
		{#snippet cell(entry, key)}
			{#if key === 'number'}
				<span class="font-mono font-medium text-zinc-900">{entry.return_number}</span>
			{:else if key === 'order'}
				<span class="font-mono text-zinc-700">{entry.order.order_number}</span>
				<span class="block text-xs text-zinc-500">{entry.order.customer_name}</span>
			{:else if key === 'reason'}
				<span class="text-zinc-700">{RETURN_REASON_LABELS[entry.reason] ?? entry.reason}</span>
			{:else if key === 'refund'}
				<span class="font-mono text-zinc-700 tabular-nums">{formatPrice(entry.refund_amount)}</span>
			{:else if key === 'status'}
				<span class="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
					{RETURN_STATUS_LABELS[entry.status]}
				</span>
			{:else if key === 'date'}
				<span class="text-zinc-500">{formatDate(entry.created_at)}</span>
			{:else}
				<a href={resolve('/returns/[id]', { id: String(entry.id) })} class="row-action">Detail</a>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.returns.meta} />
</div>
