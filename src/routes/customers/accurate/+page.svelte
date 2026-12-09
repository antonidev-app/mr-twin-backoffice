<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { sync } from '$lib/api/accurateCustomers';
	import { ApiError } from '$lib/api/client';
	import Button from '$lib/components/Button.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let syncing = $state(false);

	async function runSync() {
		syncing = true;
		try {
			await sync(auth.token!);
			await invalidateAll();
			toast.show('Sync dijadwalkan. Butuh sekitar 15 menit.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menjadwalkan sync.', 'error');
		} finally {
			syncing = false;
		}
	}

	let syncText = $derived.by(() => {
		const log = data.lastSync;
		if (!log) return 'Belum pernah disinkronkan.';
		const when = new Date(log.started_at).toLocaleString('id-ID', {
			dateStyle: 'medium',
			timeStyle: 'short'
		});
		const state = { running: 'sedang berjalan', success: 'berhasil', failed: 'gagal' }[log.status];
		return `Sinkron terakhir ${when}, ${state}.`;
	});

	const columns = [
		{ key: 'name', label: 'Nama' },
		{ key: 'phone', label: 'Nomor HP' },
		{ key: 'email', label: 'Email' },
		{ key: 'tier', label: 'Tier Harga' }
	];
</script>

<svelte:head>
	<title>Customer Accurate — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader
		title="Customer Accurate"
		subtitle="{data.customers.meta.total.toLocaleString('id-ID')} data, hanya baca. {syncText}"
		back={{ href: resolve('/customers'), label: 'Kembali ke Customer' }}
	>
		{#snippet actions()}
			<Button onclick={runSync} disabled={syncing} variant="outline">
				Sinkronkan dari Accurate
			</Button>
		{/snippet}
	</PageHeader>

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari nama, nomor pelanggan, HP, atau email..."
			aria-label="Cari customer Accurate"
			class="field flex-1 basis-56"
		/>
		<select name="price_category_id" aria-label="Tier harga" class="field w-auto">
			<option value="">Semua tier</option>
			{#each data.priceCategories as category (category.id)}
				<option value={String(category.id)}>{category.name ?? `#${category.accurate_id}`}</option>
			{/each}
		</select>
		<select name="conflict" aria-label="Tier bentrok" class="field w-auto">
			<option value="">Semua data</option>
			<option value="1">Hanya tier bentrok</option>
		</select>
	</FilterBar>

	<DataTable {columns} rows={data.customers.data} empty="Tidak ada data ditemukan.">
		{#snippet cell(customer, key)}
			{#if key === 'name'}
				<span class="font-medium text-zinc-800">{customer.name ?? '—'}</span>
				<span class="block text-xs text-zinc-500">
					{customer.customer_no}{customer.suspended ? ' · nonaktif' : ''}
				</span>
			{:else if key === 'phone'}
				<span class="font-mono text-zinc-700">{customer.phone ?? '—'}</span>
			{:else if key === 'email'}
				<span class="break-all text-zinc-500">{customer.email ?? '—'}</span>
			{:else}
				<span class="text-zinc-700">{customer.price_category ?? '—'}</span>
				{#if customer.tier_conflict}
					<span class="block text-xs font-medium text-warning-700">
						Kontak sama, tier berbeda
					</span>
				{/if}
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.customers.meta} />
</div>
