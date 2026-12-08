<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { sync, update, type Branch } from '$lib/api/branches';
	import { ApiError } from '$lib/api/client';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let branches = $derived(data.branches.map((branch) => ({ ...branch })));
	let search = $state('');
	let show = $state<'all' | 'active' | 'inactive'>('all');
	let busy = $state(false);

	let visible = $derived(
		branches.filter(
			(b) =>
				(show === 'all' || b.is_active === (show === 'active')) &&
				`${b.name} ${b.warehouse_name} ${b.city ?? ''}`.toLowerCase().includes(search.toLowerCase())
		)
	);
	let activeCount = $derived(data.branches.filter((b) => b.is_active).length);

	async function run(action: () => Promise<unknown>, success: string) {
		busy = true;
		try {
			await action();
			await invalidateAll();
			toast.show(success);
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan cabang.', 'error');
		} finally {
			busy = false;
		}
	}

	function save(e: SubmitEvent, branch: Branch) {
		e.preventDefault();
		return run(
			() =>
				update(
					branch.id,
					{
						name: branch.name,
						address: branch.address,
						city: branch.city,
						phone: branch.phone,
						latitude: branch.latitude,
						longitude: branch.longitude,
						is_active: branch.is_active
					},
					auth.token!
				),
			'Cabang disimpan.'
		);
	}

	function formatSynced(value: string | null) {
		return value
			? new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
			: 'belum pernah';
	}
</script>

<svelte:head>
	<title>Cabang — Mr. Twin Admin</title>
</svelte:head>

<div class="px-8 py-8">
	<div class="mb-6 flex flex-wrap items-start justify-between gap-3">
		<div>
			<h1 class="mb-1 text-2xl font-semibold tracking-tight text-zinc-900">Cabang</h1>
			<p class="text-sm text-zinc-500">
				{activeCount} cabang melayani online. Daftar berasal dari gudang di Accurate; aktifkan yang berupa
				toko.
			</p>
		</div>
		<Button
			onclick={() => run(() => sync(auth.token!), 'Sync dijadwalkan.')}
			disabled={busy}
			variant="outline"
		>
			Sinkronkan dari Accurate
		</Button>
	</div>

	<div class="mb-4 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-resting">
		<div class="flex-1 basis-56">
			<label for="search" class="mb-1 block text-xs font-medium text-zinc-500">Cari</label>
			<input
				id="search"
				type="search"
				placeholder="Nama cabang atau kota"
				bind:value={search}
				class="field"
			/>
		</div>
		<div>
			<label for="show" class="mb-1 block text-xs font-medium text-zinc-500">Status</label>
			<select id="show" bind:value={show} class="field w-auto">
				<option value="all">Semua</option>
				<option value="active">Melayani online</option>
				<option value="inactive">Tidak aktif</option>
			</select>
		</div>
		<p class="text-sm text-zinc-500">{visible.length} cabang</p>
	</div>

	{#if visible.length === 0}
		<p class="text-sm text-zinc-500">
			{branches.length === 0 ? 'Belum ada cabang. Jalankan sinkronisasi.' : 'Tidak ada yang cocok.'}
		</p>
	{:else}
		<div class="space-y-2">
			{#each visible as branch (branch.id)}
				<details class="rounded-lg bg-white shadow-resting">
					<summary class="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 p-4">
						<span class="font-medium text-zinc-900">{branch.name}</span>
						<span
							class="rounded-full px-2 py-0.5 text-xs font-medium {branch.is_active
								? 'bg-accent-100 text-accent-700'
								: 'bg-zinc-100 text-zinc-500'}"
						>
							{branch.is_active ? 'Melayani online' : 'Tidak aktif'}
						</span>
						{#if branch.is_active && !branch.address}
							<span class="text-xs font-medium text-amber-600">Alamat belum diisi</span>
						{/if}
						<span class="ml-auto text-xs text-zinc-500">
							{#if branch.is_active}
								{branch.stocked_items} barang berstok · {formatSynced(branch.stock_synced_at)}
							{/if}
						</span>
					</summary>

					<form
						onsubmit={(e) => save(e, branch)}
						class="grid gap-3 border-t border-zinc-100 p-4 sm:grid-cols-2"
					>
						<p class="text-xs text-zinc-500 sm:col-span-2">
							Gudang Accurate: {branch.warehouse_name}
						</p>
						<label class="text-xs font-medium text-zinc-500">
							Nama tampil
							<input required maxlength="100" bind:value={branch.name} class="field mt-1 w-full" />
						</label>
						<label class="text-xs font-medium text-zinc-500">
							Telepon
							<input maxlength="30" bind:value={branch.phone} class="field mt-1 w-full" />
						</label>
						<label class="text-xs font-medium text-zinc-500 sm:col-span-2">
							Alamat
							<input maxlength="500" bind:value={branch.address} class="field mt-1 w-full" />
						</label>
						<label class="text-xs font-medium text-zinc-500">
							Kota
							<input maxlength="100" bind:value={branch.city} class="field mt-1 w-full" />
						</label>
						<div class="grid grid-cols-2 gap-3">
							<label class="text-xs font-medium text-zinc-500">
								Latitude
								<input
									type="number"
									step="any"
									min="-90"
									max="90"
									bind:value={branch.latitude}
									class="field mt-1 w-full"
								/>
							</label>
							<label class="text-xs font-medium text-zinc-500">
								Longitude
								<input
									type="number"
									step="any"
									min="-180"
									max="180"
									bind:value={branch.longitude}
									class="field mt-1 w-full"
								/>
							</label>
						</div>
						<label class="flex items-center gap-2 text-sm text-zinc-600">
							<input type="checkbox" bind:checked={branch.is_active} />
							Melayani pesanan online
						</label>
						<div class="sm:text-right">
							<Button type="submit" disabled={busy}>Simpan</Button>
						</div>
					</form>
				</details>
			{/each}
		</div>
	{/if}
</div>
