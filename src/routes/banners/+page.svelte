<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { remove } from '$lib/api/banners';
	import { ApiError } from '$lib/api/client';
	import type { AdminBanner } from '$lib/api/types';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { publishedClass } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let target = $state<AdminBanner | null>(null);
	let deleting = $state(false);

	async function destroy() {
		if (!target) return;
		deleting = true;
		try {
			await remove(target.id, auth.token!);
			target = null;
			toast.show('Banner dihapus.');
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menghapus banner.', 'error');
		} finally {
			deleting = false;
		}
	}

	const columns = [
		{ key: 'image', label: 'Gambar' },
		{ key: 'title', label: 'Judul' },
		{ key: 'order', label: 'Urutan' },
		{ key: 'status', label: 'Status' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Banner — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader title="Banner" subtitle="{data.banners.meta.total} banner promosi">
		{#snippet actions()}
			<Button href={resolve('/banners/create')}>+ Tambah Banner</Button>
		{/snippet}
	</PageHeader>

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari judul banner..."
			aria-label="Cari banner"
			class="field flex-1 basis-56"
		/>
		<select name="is_active" aria-label="Status" class="field w-auto">
			<option value="">Semua status</option>
			<option value="true">Aktif</option>
			<option value="false">Nonaktif</option>
		</select>
	</FilterBar>

	<DataTable {columns} rows={data.banners.data} empty="Tidak ada banner.">
		{#snippet cell(banner, key)}
			{#if key === 'image'}
				{#if banner.image}
					<img src={banner.image} alt="" class="h-10 w-20 rounded-lg object-cover" />
				{:else}
					<div class="h-10 w-20 rounded-lg bg-zinc-100"></div>
				{/if}
			{:else if key === 'title'}
				<span class="font-medium text-zinc-800">{banner.title}</span>
			{:else if key === 'order'}
				<span class="font-mono text-zinc-700 tabular-nums">{banner.sort_order}</span>
			{:else if key === 'status'}
				<Badge class={publishedClass(banner.is_active)}>
					{banner.is_active ? 'Aktif' : 'Nonaktif'}
				</Badge>
			{:else}
				<a href={resolve('/banners/[id]/edit', { id: String(banner.id) })} class="row-action">
					Edit
				</a>
				<button type="button" onclick={() => (target = banner)} class="row-delete">Hapus</button>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.banners.meta} />
</div>

{#if target}
	<ConfirmDialog
		title="Hapus banner?"
		message="Banner &quot;{target.title}&quot; beserta gambarnya akan dihapus permanen."
		busy={deleting}
		onconfirm={destroy}
		oncancel={() => (target = null)}
	/>
{/if}
