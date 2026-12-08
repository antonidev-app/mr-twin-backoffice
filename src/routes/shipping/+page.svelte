<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ApiError } from '$lib/api/client';
	import { remove, type ShippingZone } from '$lib/api/shipping';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { formatPrice, publishedClass } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let target = $state<ShippingZone | null>(null);
	let deleting = $state(false);

	async function destroy() {
		if (!target) return;
		deleting = true;
		try {
			await remove(target.id, auth.token!);
			target = null;
			toast.show('Zona dihapus.');
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menghapus zona.', 'error');
		} finally {
			deleting = false;
		}
	}

	const columns = [
		{ key: 'name', label: 'Nama Zona' },
		{ key: 'rate', label: 'Tarif' },
		{ key: 'status', label: 'Status' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Ongkos Kirim — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader
		title="Ongkos Kirim"
		subtitle="Tarif tetap per zona. Selama belum ada zona aktif, checkout tidak mengenakan ongkos kirim."
	>
		{#snippet actions()}
			<Button href={resolve('/shipping/create')}>+ Tambah Zona</Button>
		{/snippet}
	</PageHeader>

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari nama zona..."
			aria-label="Cari zona"
			class="field flex-1 basis-56"
		/>
		<select name="status" aria-label="Status" class="field w-auto">
			<option value="">Semua status</option>
			<option value="active">Aktif</option>
			<option value="inactive">Nonaktif</option>
		</select>
	</FilterBar>

	<DataTable {columns} rows={data.zones.data} empty="Tidak ada zona.">
		{#snippet cell(zone, key)}
			{#if key === 'name'}
				<span class="font-medium text-zinc-800">{zone.name}</span>
			{:else if key === 'rate'}
				<span class="font-mono text-zinc-700 tabular-nums">{formatPrice(Number(zone.rate))}</span>
			{:else if key === 'status'}
				<Badge class={publishedClass(zone.is_active)}>
					{zone.is_active ? 'Aktif' : 'Nonaktif'}
				</Badge>
			{:else}
				<a href={resolve('/shipping/[id]/edit', { id: String(zone.id) })} class="row-action">Edit</a
				>
				<button type="button" onclick={() => (target = zone)} class="row-delete">Hapus</button>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.zones.meta} />
</div>

{#if target}
	<ConfirmDialog
		title="Hapus zona?"
		message="Zona &quot;{target.name}&quot; akan dihapus dan tidak bisa dipilih saat checkout."
		busy={deleting}
		onconfirm={destroy}
		oncancel={() => (target = null)}
	/>
{/if}
