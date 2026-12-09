<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ApiError } from '$lib/api/client';
	import { updatePriceCategory } from '$lib/api/customers';
	import type { AdminCustomer, PriceCategory } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { customer, priceCategories }: { customer: AdminCustomer; priceCategories: PriceCategory[] } =
		$props();

	// Only a tier an admin chose is a choice here; the rest follows Accurate.
	let priceCategoryId = $derived(
		customer.tier_set_by_admin ? (customer.price_category_id ?? null) : null
	);
	let followed = $derived(
		customer.tier_set_by_admin
			? null
			: priceCategories.find((c) => c.id === customer.price_category_id)?.name
	);
	let saving = $state(false);

	async function save(e: SubmitEvent) {
		e.preventDefault();
		saving = true;
		try {
			await updatePriceCategory(customer.id, priceCategoryId, auth.token!);
			toast.show('Tier harga customer diperbarui.');
			await goto(resolve('/customers'));
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal memperbarui tier harga.', 'error');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>{customer.name} — Mr. Twin Admin</title>
</svelte:head>

<form onsubmit={save} class="surface space-y-5 p-6">
	<dl class="grid gap-4 text-sm sm:grid-cols-2">
		{#each [['Nama', customer.name], ['Email', customer.email], ['Telepon', customer.phone], ['Perusahaan', customer.company_name], ['NPWP', customer.tax_id], ['Terverifikasi (OTP)', customer.verified_phone ?? customer.verified_email]] as [label, value] (label)}
			<div>
				<dt class="text-xs text-zinc-500">{label}</dt>
				<dd class="font-medium wrap-break-word text-zinc-900">{value || '—'}</dd>
			</div>
		{/each}
	</dl>

	<label class="block max-w-sm text-sm font-medium text-zinc-700">
		Tier Harga
		<select bind:value={priceCategoryId} class="field mt-1.5">
			<option value={null}>
				Otomatis{followed ? ` (Accurate: ${followed})` : ' (ikut Accurate, atau harga umum)'}
			</option>
			{#each priceCategories as category (category.id)}
				<option value={category.id}>{category.name ?? `#${category.accurate_id}`}</option>
			{/each}
		</select>
	</label>

	<div class="flex gap-2">
		<Button type="submit" disabled={saving}>
			{saving ? 'Menyimpan...' : 'Simpan Perubahan'}
		</Button>
		<Button variant="ghost" href={resolve('/customers')}>Batal</Button>
	</div>
</form>
