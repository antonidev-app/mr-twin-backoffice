<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { ApiError } from '$lib/api/client';
	import { create, remove, update } from '$lib/api/users';
	import type { AdminUser } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let accounts = $derived(
		data.users.map((user) => ({
			id: user.id,
			name: user.name,
			email: user.email,
			branch_id: user.branch?.id ?? null,
			password: ''
		}))
	);
	let blank = { name: '', email: '', password: '', branch_id: null as number | null };
	let draft = $state({ ...blank });
	let busy = $state(false);

	// Active branches, plus any an account is still assigned to.
	let options = $derived(
		data.branches.filter((b) => b.is_active || data.users.some((u) => u.branch?.id === b.id))
	);

	async function run(action: () => Promise<unknown>, success: string) {
		busy = true;
		try {
			await action();
			await invalidateAll();
			toast.show(success);
			return true;
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan akun.', 'error');
			return false;
		} finally {
			busy = false;
		}
	}

	async function add(e: SubmitEvent) {
		e.preventDefault();
		if (await run(() => create(draft, auth.token!), 'Akun dibuat.')) draft = { ...blank };
	}

	function save(e: SubmitEvent, account: (typeof accounts)[number]) {
		e.preventDefault();
		const { id, ...input } = account;
		return run(() => update(id, input, auth.token!), 'Akun disimpan.');
	}

	function destroy(account: Pick<AdminUser, 'id' | 'name'>) {
		if (!confirm(`Hapus akun "${account.name}"?`)) return;
		return run(() => remove(account.id, auth.token!), 'Akun dihapus.');
	}
</script>

<svelte:head>
	<title>Akun — Mr. Twin Admin</title>
</svelte:head>

{#snippet branchSelect(value: number | null, set: (id: number | null) => void, disabled: boolean)}
	<select
		aria-label="Akses"
		{value}
		{disabled}
		onchange={(e) => set(Number(e.currentTarget.value) || null)}
		class="field w-56"
	>
		<option value={null}>Admin pusat (semua)</option>
		{#each options as branch (branch.id)}
			<option value={branch.id}>{branch.name}</option>
		{/each}
	</select>
{/snippet}

<div class="px-8 py-8">
	<h1 class="mb-1 text-2xl font-semibold tracking-tight text-zinc-900">Akun</h1>
	<p class="mb-6 text-sm text-zinc-500">
		Admin cabang hanya melihat dan mengurus pesanan serta retur cabangnya.
	</p>

	<form
		onsubmit={add}
		class="mb-6 flex flex-wrap items-center gap-3 rounded-lg bg-white p-4 shadow-resting"
	>
		<input
			aria-label="Nama akun baru"
			placeholder="Nama"
			required
			bind:value={draft.name}
			class="field w-44"
		/>
		<input
			aria-label="Email akun baru"
			type="email"
			placeholder="Email"
			required
			bind:value={draft.email}
			class="field w-56"
		/>
		<input
			aria-label="Password akun baru"
			type="password"
			placeholder="Password (min. 8)"
			required
			minlength="8"
			autocomplete="new-password"
			bind:value={draft.password}
			class="field w-48"
		/>
		{@render branchSelect(draft.branch_id, (id) => (draft.branch_id = id), false)}
		<Button type="submit" disabled={busy}>+ Tambah Akun</Button>
	</form>

	<div class="space-y-2">
		{#each accounts as account (account.id)}
			<form
				onsubmit={(e) => save(e, account)}
				aria-label={account.email}
				class="flex flex-wrap items-center gap-3 rounded-lg bg-white p-4 shadow-resting"
			>
				<input aria-label="Nama" required bind:value={account.name} class="field w-44" />
				<input
					aria-label="Email"
					type="email"
					required
					bind:value={account.email}
					class="field w-56"
				/>
				<input
					aria-label="Password baru"
					type="password"
					placeholder="Password baru (opsional)"
					minlength="8"
					autocomplete="new-password"
					bind:value={account.password}
					class="field w-48"
				/>
				{@render branchSelect(
					account.branch_id,
					(id) => (account.branch_id = id),
					account.id === auth.user?.id
				)}
				<Button type="submit" disabled={busy} variant="outline">Simpan</Button>
				{#if account.id === auth.user?.id}
					<span class="text-xs text-zinc-500">Akun Anda</span>
				{:else}
					<button
						type="button"
						onclick={() => destroy(account)}
						disabled={busy}
						class="text-sm font-medium text-red-600 hover:underline"
					>
						Hapus
					</button>
				{/if}
			</form>
		{/each}
	</div>
</div>
