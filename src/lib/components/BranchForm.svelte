<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { update, type Branch } from '$lib/api/branches';
	import { ApiError } from '$lib/api/client';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { branch }: { branch: Branch } = $props();

	let name = $derived(branch.name);
	let phone = $derived(branch.phone);
	let address = $derived(branch.address);
	let city = $derived(branch.city);
	let latitude = $derived(branch.latitude);
	let longitude = $derived(branch.longitude);
	let isActive = $derived(branch.is_active);
	let saving = $state(false);

	async function save(e: SubmitEvent) {
		e.preventDefault();
		saving = true;
		try {
			await update(
				branch.id,
				{ name, address, city, phone, latitude, longitude, is_active: isActive },
				auth.token!
			);
			toast.show('Cabang disimpan.');
			await goto(resolve('/branches'));
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan cabang.', 'error');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>{branch.name} — Mr. Twin Admin</title>
</svelte:head>

<form onsubmit={save} class="surface grid gap-4 p-6 sm:grid-cols-2">
	<p class="text-sm text-zinc-600 sm:col-span-2">
		Gudang Accurate: <span class="font-medium text-zinc-900">{branch.warehouse_name}</span>
	</p>
	<label class="text-sm font-medium text-zinc-700">
		Nama tampil
		<input required maxlength="100" bind:value={name} class="field mt-1.5" />
	</label>
	<label class="text-sm font-medium text-zinc-700">
		Telepon
		<input maxlength="30" bind:value={phone} class="field mt-1.5" />
	</label>
	<label class="text-sm font-medium text-zinc-700 sm:col-span-2">
		Alamat
		<input maxlength="500" bind:value={address} class="field mt-1.5" />
	</label>
	<label class="text-sm font-medium text-zinc-700">
		Kota
		<input maxlength="100" bind:value={city} class="field mt-1.5" />
	</label>
	<div class="grid grid-cols-2 gap-3">
		<label class="text-sm font-medium text-zinc-700">
			Latitude
			<input
				type="number"
				step="any"
				min="-90"
				max="90"
				bind:value={latitude}
				class="field mt-1.5"
			/>
		</label>
		<label class="text-sm font-medium text-zinc-700">
			Longitude
			<input
				type="number"
				step="any"
				min="-180"
				max="180"
				bind:value={longitude}
				class="field mt-1.5"
			/>
		</label>
	</div>
	<label class="flex items-center gap-2 text-sm text-zinc-700 sm:col-span-2">
		<input type="checkbox" bind:checked={isActive} class="accent-accent-600" />
		Melayani pesanan online
	</label>
	<div class="flex gap-2 sm:col-span-2">
		<Button type="submit" disabled={saving}>
			{saving ? 'Menyimpan...' : 'Simpan Perubahan'}
		</Button>
		<Button variant="ghost" href={resolve('/branches')}>Batal</Button>
	</div>
</form>
