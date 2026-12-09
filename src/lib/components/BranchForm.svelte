<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { listPriceBranches, update, type Branch } from '$lib/api/branches';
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
	let priceBranchId = $derived(branch.price_branch_id);
	let saving = $state(false);

	let priceBranches = $state<{ id: number; name: string }[]>([]);
	let priceBranchError = $state(false);
	// The saved choice stays listed while the options load, or if Accurate is down.
	let options = $derived(
		priceBranches.length || !branch.price_branch_id
			? priceBranches
			: [{ id: branch.price_branch_id, name: branch.price_branch_name ?? '' }]
	);

	$effect(() => {
		listPriceBranches(auth.token!)
			.then(({ data }) => (priceBranches = data))
			.catch(() => (priceBranchError = true));
	});

	async function save(e: SubmitEvent) {
		e.preventDefault();
		saving = true;
		try {
			await update(
				branch.id,
				{
					name,
					address,
					city,
					phone,
					latitude,
					longitude,
					is_active: isActive,
					price_branch_id: priceBranchId,
					price_branch_name: options.find((o) => o.id === priceBranchId)?.name ?? null
				},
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
	<label class="text-sm font-medium text-zinc-700 sm:col-span-2">
		Harga mengikuti cabang Accurate
		<select bind:value={priceBranchId} class="field mt-1.5">
			<option value={null}>Harga pusat</option>
			{#each options as option (option.id)}
				<option value={option.id}>{option.name}</option>
			{/each}
		</select>
		{#if priceBranchError}
			<span class="mt-1 block text-xs font-normal text-warning-700">
				Daftar cabang Accurate gagal dimuat.
			</span>
		{/if}
	</label>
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
