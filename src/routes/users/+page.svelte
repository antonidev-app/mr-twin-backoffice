<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ApiError } from '$lib/api/client';
	import type { AdminUser } from '$lib/api/types';
	import { remove } from '$lib/api/users';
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

	let target = $state<AdminUser | null>(null);
	let deleting = $state(false);

	async function destroy() {
		if (!target) return;
		deleting = true;
		try {
			await remove(target.id, auth.token!);
			target = null;
			toast.show('Akun dihapus.');
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menghapus akun.', 'error');
		} finally {
			deleting = false;
		}
	}

	const columns = [
		{ key: 'name', label: 'Nama' },
		{ key: 'email', label: 'Email' },
		{ key: 'access', label: 'Akses' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Akun — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader title="Akun" subtitle="{data.total} akun backoffice">
		{#snippet actions()}
			<Button href={resolve('/users/create')}>+ Tambah Akun</Button>
		{/snippet}
	</PageHeader>

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari nama atau email..."
			aria-label="Cari akun"
			class="field flex-1 basis-56"
		/>
		<select name="access" aria-label="Akses" class="field w-auto">
			<option value="">Semua akses</option>
			<option value="central">Admin pusat</option>
			{#each data.branches as branch (branch.id)}
				<option value={String(branch.id)}>{branch.name}</option>
			{/each}
		</select>
	</FilterBar>

	<DataTable {columns} rows={data.users.data} empty="Tidak ada akun yang cocok.">
		{#snippet cell(user, key)}
			{#if key === 'name'}
				<span class="font-medium text-zinc-800">{user.name}</span>
				{#if user.id === auth.user?.id}
					<span
						class="ml-1.5 rounded-lg bg-accent-100 px-2 py-0.5 text-xs font-medium text-accent-700"
					>
						Akun Anda
					</span>
				{/if}
			{:else if key === 'email'}
				<span class="break-all text-zinc-500">{user.email}</span>
			{:else if key === 'access'}
				<span class="text-zinc-700">{user.branch?.name ?? 'Admin pusat (semua)'}</span>
			{:else}
				<a href={resolve('/users/[id]/edit', { id: String(user.id) })} class="row-action">Edit</a>
				{#if user.id !== auth.user?.id}
					<button type="button" onclick={() => (target = user)} class="row-delete">Hapus</button>
				{/if}
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.users.meta} />
</div>

{#if target}
	<ConfirmDialog
		title="Hapus akun?"
		message="Akun &quot;{target.name}&quot; ({target.email}) tidak akan bisa login lagi."
		busy={deleting}
		onconfirm={destroy}
		oncancel={() => (target = null)}
	/>
{/if}
