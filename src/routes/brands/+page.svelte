<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { remove } from '$lib/api/brands';
	import { ApiError } from '$lib/api/client';
	import type { AdminBrand } from '$lib/api/types';
	import BrandLogo from '$lib/components/BrandLogo.svelte';
	import Button from '$lib/components/Button.svelte';
	import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let target = $state<AdminBrand | null>(null);
	let deleting = $state(false);

	async function destroy() {
		if (!target) return;
		deleting = true;
		try {
			await remove(target.id, auth.token!);
			toast.show('Brand dihapus.');
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menghapus brand.', 'error');
		} finally {
			target = null;
			deleting = false;
		}
	}

	const columns = [
		{ key: 'logo', label: 'Logo' },
		{ key: 'name', label: 'Nama' },
		{ key: 'products', label: 'Jumlah Produk' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Brand — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader title="Brand" subtitle="{data.brands.total} brand">
		{#snippet actions()}
			<Button href={resolve('/brands/create')}>+ Tambah Brand</Button>
		{/snippet}
	</PageHeader>

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari nama brand..."
			aria-label="Cari brand"
			class="field flex-1 basis-56"
		/>
	</FilterBar>

	<DataTable {columns} rows={data.brands.data} empty="Tidak ada brand.">
		{#snippet cell(brand, key)}
			{#if key === 'logo'}
				<BrandLogo name={brand.name} logo={brand.logo} />
			{:else if key === 'name'}
				<span class="font-medium text-zinc-800">{brand.name}</span>
			{:else if key === 'products'}
				<span class="font-mono text-zinc-700 tabular-nums">{brand.products_count}</span>
			{:else}
				<a href={resolve('/brands/[id]/edit', { id: String(brand.id) })} class="row-action">
					Edit
				</a>
				<button type="button" onclick={() => (target = brand)} class="row-delete">Hapus</button>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.brands} />
</div>

{#if target}
	<ConfirmDialog
		title="Hapus brand?"
		message="Brand &quot;{target.name}&quot; beserta logonya akan dihapus permanen."
		busy={deleting}
		onconfirm={destroy}
		oncancel={() => (target = null)}
	/>
{/if}
