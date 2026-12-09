<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '$lib/components/Button.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function tierName(id: number | null | undefined) {
		const category = data.priceCategories.find((c) => c.id === id);
		return category ? (category.name ?? `#${category.accurate_id}`) : 'Default (harga umum)';
	}

	const columns = [
		{ key: 'name', label: 'Nama' },
		{ key: 'email', label: 'Email' },
		{ key: 'phone', label: 'Telepon' },
		{ key: 'company', label: 'Perusahaan' },
		{ key: 'tier', label: 'Tier Harga' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Customer — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader title="Customer" subtitle="{data.customers.meta.total} customer terdaftar">
		{#snippet actions()}
			<Button href={resolve('/customers/accurate')} variant="outline">Data Accurate</Button>
		{/snippet}
	</PageHeader>

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari nama, email, atau perusahaan..."
			aria-label="Cari customer"
			class="field flex-1 basis-56"
		/>
	</FilterBar>

	<DataTable {columns} rows={data.customers.data} empty="Tidak ada customer ditemukan.">
		{#snippet cell(customer, key)}
			{#if key === 'name'}
				<span class="font-medium text-zinc-800">{customer.name}</span>
			{:else if key === 'email'}
				<span class="break-all text-zinc-500">{customer.email ?? '—'}</span>
			{:else if key === 'phone'}
				<span class="text-zinc-500">{customer.phone ?? customer.verified_phone ?? '—'}</span>
			{:else if key === 'company'}
				<span class="text-zinc-500">{customer.company_name ?? '—'}</span>
				{#if customer.tax_id}
					<span class="block font-mono text-xs text-zinc-500">NPWP {customer.tax_id}</span>
				{/if}
			{:else if key === 'tier'}
				<span class="text-zinc-700">{tierName(customer.price_category_id)}</span>
			{:else}
				<a href={resolve('/customers/[id]/edit', { id: String(customer.id) })} class="row-action">
					Edit
				</a>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.customers.meta} />
</div>
