<script lang="ts">
	import { resolve } from '$app/paths';
	import Badge from '$lib/components/Badge.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { formatDate, formatPrice, orderStatusClass, orderStatusLabel } from '$lib/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const columns = [
		{ key: 'number', label: 'No. Order' },
		{ key: 'customer', label: 'Customer' },
		{ key: 'branch', label: 'Cabang' },
		{ key: 'total', label: 'Total' },
		{ key: 'status', label: 'Status' },
		{ key: 'date', label: 'Tanggal' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Pesanan — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader title="Pesanan" subtitle="{data.orders.meta.total} pesanan" />

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari no. order atau customer..."
			aria-label="Cari pesanan"
			class="field flex-1 basis-56"
		/>
		<select name="status" aria-label="Status" class="field w-auto">
			<option value="">Semua status</option>
			<option value="pending">Pending</option>
			<option value="processing">Processing</option>
			<option value="shipped">Shipped</option>
			<option value="completed">Completed</option>
			<option value="cancelled">Cancelled</option>
		</select>
		<select name="accurate" aria-label="Pencatatan Accurate" class="field w-auto">
			<option value="">Semua pencatatan</option>
			<option value="pending">Belum dicatat di Accurate</option>
		</select>
		{#if data.branches.length}
			<select name="branch_id" aria-label="Cabang" class="field w-auto">
				<option value="">Semua cabang</option>
				{#each data.branches as branch (branch.id)}
					<option value={String(branch.id)}>{branch.name}</option>
				{/each}
			</select>
		{/if}
	</FilterBar>

	<DataTable {columns} rows={data.orders.data} empty="Tidak ada pesanan.">
		{#snippet cell(order, key)}
			{#if key === 'number'}
				<span class="font-mono font-medium text-zinc-900">{order.order_number}</span>
			{:else if key === 'customer'}
				<span class="text-zinc-700">{order.customer.name}</span>
				<span class="block text-xs text-zinc-500">{order.customer.email}</span>
			{:else if key === 'branch'}
				<span class="text-zinc-700">{order.branch_name ?? '—'}</span>
				{#if order.fulfillment_method === 'pickup'}
					<span class="block text-xs font-medium text-accent-700">Ambil di toko</span>
				{/if}
			{:else if key === 'total'}
				<span class="font-mono text-zinc-700 tabular-nums">{formatPrice(order.total_amount)}</span>
			{:else if key === 'status'}
				<Badge class={orderStatusClass(order.status)}>{orderStatusLabel(order)}</Badge>
			{:else if key === 'date'}
				<span class="text-zinc-500">{formatDate(order.created_at)}</span>
			{:else}
				<a href={resolve('/orders/[id]', { id: String(order.id) })} class="row-action">Detail</a>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.orders.meta} />
</div>
