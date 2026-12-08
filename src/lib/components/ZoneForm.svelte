<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ApiError } from '$lib/api/client';
	import { create, update, type ShippingZone } from '$lib/api/shipping';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { zone }: { zone?: ShippingZone } = $props();

	let name = $derived(zone?.name ?? '');
	let rate = $derived<number | null>(zone ? Number(zone.rate) : null);
	let isActive = $derived(zone?.is_active ?? true);
	let saving = $state(false);

	async function save(e: SubmitEvent) {
		e.preventDefault();
		saving = true;
		const input = { name, rate: rate ?? 0, is_active: isActive };

		try {
			if (zone) await update(zone.id, input, auth.token!);
			else await create(input, auth.token!);
			toast.show(zone ? 'Zona disimpan.' : 'Zona ditambahkan.');
			await goto(resolve('/shipping'));
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan zona.', 'error');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>{zone ? zone.name : 'Tambah Zona'} — Mr. Twin Admin</title>
</svelte:head>

<form onsubmit={save} class="surface space-y-4 p-6">
	<div class="grid gap-4 sm:grid-cols-2">
		<label class="text-sm font-medium text-zinc-700">
			Nama Zona
			<input required maxlength="100" bind:value={name} class="field mt-1.5" />
		</label>
		<label class="text-sm font-medium text-zinc-700">
			Tarif (Rp)
			<input type="number" required min="0" bind:value={rate} class="field mt-1.5" />
		</label>
	</div>

	<label class="flex items-center gap-2 text-sm text-zinc-700">
		<input type="checkbox" bind:checked={isActive} class="accent-accent-600" />
		Aktif
	</label>

	<div class="flex gap-2">
		<Button type="submit" disabled={saving}>
			{saving ? 'Menyimpan...' : zone ? 'Simpan Perubahan' : 'Simpan Zona'}
		</Button>
		<Button variant="ghost" href={resolve('/shipping')}>Batal</Button>
	</div>
</form>
