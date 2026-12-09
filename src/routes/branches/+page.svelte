<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { sync } from '$lib/api/branches';
	import { ApiError } from '$lib/api/client';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { publishedClass } from '$lib/format';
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
			toast.show('Sync dijadwalkan.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menjadwalkan sync.', 'error');
		} finally {
			syncing = false;
		}
	}

	function formatSynced(value: string | null) {
		return value
			? new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
			: 'belum pernah';
	}

	const columns = [
		{ key: 'name', label: 'Cabang' },
		{ key: 'city', label: 'Kota' },
		{ key: 'status', label: 'Status' },
		{ key: 'stock', label: 'Barang Berstok' },
		{ key: 'synced', label: 'Sinkron Terakhir' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Cabang — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader
		title="Cabang"
		subtitle="{data.activeCount} cabang melayani online. Daftar berasal dari gudang di Accurate; aktifkan yang berupa toko."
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
			placeholder="Cari nama cabang atau kota..."
			aria-label="Cari cabang"
			class="field flex-1 basis-56"
		/>
		<select name="status" aria-label="Status" class="field w-auto">
			<option value="">Semua status</option>
			<option value="active">Melayani online</option>
			<option value="inactive">Tidak aktif</option>
		</select>
	</FilterBar>

	<DataTable
		{columns}
		rows={data.branches.data}
		empty="Tidak ada cabang. Jalankan sinkronisasi bila daftar masih kosong."
	>
		{#snippet cell(branch, key)}
			{#if key === 'name'}
				<span class="font-medium text-zinc-800">{branch.name}</span>
				<span class="block text-xs text-zinc-500">{branch.warehouse_name}</span>
				{#if branch.is_active}
					<span class="block text-xs text-zinc-500">
						Harga: {branch.price_branch_name ?? 'pusat'}
					</span>
				{/if}
				{#if branch.is_active && !branch.address}
					<span class="block text-xs font-medium text-warning-700">Alamat belum diisi</span>
				{/if}
			{:else if key === 'city'}
				<span class="text-zinc-700">{branch.city || '—'}</span>
			{:else if key === 'status'}
				<Badge class={publishedClass(branch.is_active)}>
					{branch.is_active ? 'Melayani online' : 'Tidak aktif'}
				</Badge>
			{:else if key === 'stock'}
				<span class="font-mono text-zinc-700 tabular-nums">
					{branch.is_active ? branch.stocked_items : '—'}
				</span>
			{:else if key === 'synced'}
				<span class="text-zinc-500">
					{branch.is_active ? formatSynced(branch.stock_synced_at) : '—'}
				</span>
			{:else}
				<a href={resolve('/branches/[id]/edit', { id: String(branch.id) })} class="row-action">
					Edit
				</a>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.branches.meta} />
</div>
