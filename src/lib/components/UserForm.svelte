<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { Branch } from '$lib/api/branches';
	import { ApiError } from '$lib/api/client';
	import type { AdminUser } from '$lib/api/types';
	import { create, update } from '$lib/api/users';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { user, branches }: { user?: AdminUser; branches: Branch[] } = $props();

	let name = $derived(user?.name ?? '');
	let email = $derived(user?.email ?? '');
	let branchId = $derived(user?.branch?.id ?? null);
	let password = $state('');
	let saving = $state(false);

	let isSelf = $derived(!!user && user.id === auth.user?.id);
	// Active branches, plus the one this account is still assigned to.
	let options = $derived(branches.filter((b) => b.is_active || b.id === user?.branch?.id));

	async function save(e: SubmitEvent) {
		e.preventDefault();
		saving = true;
		const input = { name, email, password, branch_id: branchId };

		try {
			if (user) {
				const { data } = await update(user.id, input, auth.token!);
				if (isSelf) auth.setSession(auth.token!, data);
			} else {
				await create(input, auth.token!);
			}
			toast.show(user ? 'Akun disimpan.' : 'Akun dibuat.');
			await goto(resolve('/users'));
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan akun.', 'error');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>{user ? user.name : 'Tambah Akun'} — Mr. Twin Admin</title>
</svelte:head>

<form onsubmit={save} class="surface space-y-4 p-6">
	<div class="grid gap-4 sm:grid-cols-2">
		<label class="text-sm font-medium text-zinc-700">
			Nama
			<input required bind:value={name} class="field mt-1.5" />
		</label>
		<label class="text-sm font-medium text-zinc-700">
			Email
			<input type="email" required bind:value={email} class="field mt-1.5" />
		</label>
		<label class="text-sm font-medium text-zinc-700">
			{user ? 'Password baru (opsional)' : 'Password (min. 8 karakter)'}
			<input
				type="password"
				required={!user}
				minlength="8"
				autocomplete="new-password"
				bind:value={password}
				class="field mt-1.5"
			/>
		</label>
		<label class="text-sm font-medium text-zinc-700">
			Akses
			<select bind:value={branchId} disabled={isSelf} class="field mt-1.5">
				<option value={null}>Admin pusat (semua)</option>
				{#each options as branch (branch.id)}
					<option value={branch.id}>{branch.name}</option>
				{/each}
			</select>
		</label>
	</div>

	<p class="text-xs text-zinc-500">
		{isSelf
			? 'Ini akun Anda, jadi aksesnya tidak bisa diubah.'
			: 'Admin cabang hanya melihat dan mengurus pesanan serta retur cabangnya.'}
	</p>

	<div class="flex gap-2">
		<Button type="submit" disabled={saving}>
			{saving ? 'Menyimpan...' : user ? 'Simpan Perubahan' : 'Buat Akun'}
		</Button>
		<Button variant="ghost" href={resolve('/users')}>Batal</Button>
	</div>
</form>
