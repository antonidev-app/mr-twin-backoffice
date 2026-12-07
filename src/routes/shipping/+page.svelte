<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { ApiError } from '$lib/api/client';
	import { create, remove, update, type ShippingZone } from '$lib/api/shipping';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let zones = $derived(data.zones.map((zone) => ({ ...zone })));
	let name = $state('');
	let rate = $state<number | null>(null);
	let busy = $state(false);

	async function run(action: () => Promise<unknown>, success: string) {
		busy = true;
		try {
			await action();
			await invalidateAll();
			toast.show(success);
			return true;
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan zona.', 'error');
			return false;
		} finally {
			busy = false;
		}
	}

	async function add(e: SubmitEvent) {
		e.preventDefault();
		const saved = await run(
			() => create({ name, rate: rate ?? 0, is_active: true }, auth.token!),
			'Zona ditambahkan.'
		);
		if (saved) {
			name = '';
			rate = null;
		}
	}

	function save(zone: ShippingZone) {
		const { id, ...input } = zone;
		return run(() => update(id, input, auth.token!), 'Zona disimpan.');
	}

	function destroy(zone: ShippingZone) {
		if (!confirm(`Hapus zona "${zone.name}"?`)) return;
		return run(() => remove(zone.id, auth.token!), 'Zona dihapus.');
	}
</script>

<svelte:head>
	<title>Ongkos Kirim — Mr. Twin Admin</title>
</svelte:head>

<div class="px-8 py-8">
	<h1 class="mb-1 text-2xl font-semibold tracking-tight text-zinc-900">Ongkos Kirim</h1>
	<p class="mb-6 text-sm text-zinc-500">
		Tarif tetap per zona. Selama belum ada zona aktif, checkout tidak mengenakan ongkos kirim.
	</p>

	<form
		onsubmit={add}
		class="mb-6 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-resting"
	>
		<div class="flex-1 basis-48">
			<label for="name" class="mb-1 block text-xs font-medium text-zinc-500">Nama Zona</label>
			<input id="name" required maxlength="100" bind:value={name} class="field" />
		</div>
		<div>
			<label for="rate" class="mb-1 block text-xs font-medium text-zinc-500">Tarif (Rp)</label>
			<input id="rate" type="number" required min="0" bind:value={rate} class="field" />
		</div>
		<Button type="submit" disabled={busy}>+ Tambah Zona</Button>
	</form>

	{#if zones.length === 0}
		<p class="text-sm text-zinc-500">Belum ada zona.</p>
	{:else}
		<div class="space-y-2">
			{#each zones as zone (zone.id)}
				<div class="flex flex-wrap items-center gap-3 rounded-lg bg-white p-4 shadow-resting">
					<input aria-label="Nama zona" bind:value={zone.name} class="field flex-1 basis-48" />
					<input
						aria-label="Tarif"
						type="number"
						min="0"
						bind:value={zone.rate}
						class="field w-40"
					/>
					<label class="flex items-center gap-2 text-sm text-zinc-600">
						<input type="checkbox" bind:checked={zone.is_active} />
						Aktif
					</label>
					<Button onclick={() => save(zone)} disabled={busy} variant="outline">Simpan</Button>
					<button
						onclick={() => destroy(zone)}
						disabled={busy}
						class="text-sm font-medium text-red-600 hover:underline"
					>
						Hapus
					</button>
				</div>
			{/each}
		</div>
	{/if}
</div>
