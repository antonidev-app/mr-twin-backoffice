<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { create, update } from '$lib/api/brands';
	import { ApiError } from '$lib/api/client';
	import type { AdminBrand } from '$lib/api/types';
	import BrandLogo from '$lib/components/BrandLogo.svelte';
	import Button from '$lib/components/Button.svelte';
	import ImageDropzone from '$lib/components/ImageDropzone.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { brand }: { brand?: AdminBrand } = $props();

	// The same limits as the API.
	const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
	const MAX_BYTES = 2 * 1024 * 1024;

	let name = $derived(brand?.name ?? '');
	let image = $state<File | null>(null);
	let preview = $state<string | null>(null);
	let logoUrl = $state('');
	let linkBroken = $state(false);
	let removeLogo = $state(false);
	let saving = $state(false);

	let link = $derived(/^https?:\/\/.+/i.test(logoUrl.trim()) ? logoUrl.trim() : '');
	let shown = $derived(preview ?? (link || (removeLogo ? null : (brand?.logo ?? null))));

	$effect(() => {
		if (!image) return;
		const url = URL.createObjectURL(image);
		preview = url;
		return () => {
			URL.revokeObjectURL(url);
			preview = null;
		};
	});

	function pick(files: File[]) {
		const file = files[0];
		if (!file) return;
		if (!TYPES.includes(file.type)) {
			toast.show('Gunakan gambar JPG, PNG, atau WebP.', 'error');
		} else if (file.size > MAX_BYTES) {
			toast.show('Ukuran gambar maksimal 2 MB.', 'error');
		} else {
			image = file;
			logoUrl = '';
			removeLogo = false;
		}
	}

	// A file and a link are two ways to set the same logo: the latest one wins.
	function typedLink() {
		image = null;
		removeLogo = false;
		linkBroken = false;
	}

	async function save(e: SubmitEvent) {
		e.preventDefault();
		saving = true;
		const payload = { name, logo: image, logoUrl: logoUrl.trim(), removeLogo };

		try {
			if (brand) await update(brand.id, payload, auth.token!);
			else await create(payload, auth.token!);
			toast.show(brand ? 'Perubahan disimpan.' : 'Brand ditambahkan.');
			await goto(resolve('/brands'));
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan brand.', 'error');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>{brand ? brand.name : 'Tambah Brand'} — Mr. Twin Admin</title>
</svelte:head>

<form onsubmit={save} class="surface space-y-4 p-6">
	<div>
		<label for="name" class="mb-1.5 block text-sm font-medium text-zinc-700">Nama Brand</label>
		<input id="name" type="text" required maxlength="100" bind:value={name} class="field" />
		{#if brand?.products_count}
			<p class="mt-1.5 text-xs text-zinc-500">
				Dipakai {brand.products_count} produk. Mengganti nama ikut mengubah brand di produk tersebut.
			</p>
		{/if}
	</div>

	<div class="space-y-2">
		<p class="text-sm font-medium text-zinc-700">Logo (opsional)</p>
		{#if link && !image}
			{#if linkBroken}
				<p class="text-xs text-amber-700">
					Pratinjau tidak bisa dimuat. Server tetap mencoba mengambilnya saat disimpan.
				</p>
			{:else}
				<img
					src={link}
					alt="Pratinjau logo"
					referrerpolicy="no-referrer"
					onerror={() => (linkBroken = true)}
					class="h-24 w-40 rounded-lg border border-zinc-200 bg-white object-contain p-1"
				/>
			{/if}
		{:else if shown}
			<BrandLogo {name} logo={shown} class="h-24 w-40" />
		{/if}
		{#if image}
			<p class="flex flex-wrap items-center gap-x-3 text-xs text-zinc-600">
				<span class="wrap-break-word">{image.name}, tersimpan setelah klik Simpan</span>
				<button
					type="button"
					onclick={() => (image = null)}
					class="font-medium text-red-600 hover:underline"
				>
					Batalkan pilihan
				</button>
			</p>
		{:else if brand?.logo && !link}
			<button
				type="button"
				onclick={() => (removeLogo = !removeLogo)}
				class="text-xs font-medium {removeLogo
					? 'text-accent-700'
					: 'text-red-600'} hover:underline"
			>
				{removeLogo ? 'Batal hapus logo' : 'Hapus logo'}
			</button>
		{/if}
		<ImageDropzone
			onfiles={pick}
			hint="JPG, PNG, atau WebP, maksimal 2 MB. Latar putih atau transparan paling rapi."
			accept={TYPES.join(',')}
			multiple={false}
			large={!shown}
		/>
		<label for="logo_url" class="sr-only">URL logo</label>
		<input
			id="logo_url"
			type="url"
			maxlength="2048"
			placeholder="atau tempel URL gambar (https://…)"
			bind:value={logoUrl}
			oninput={typedLink}
			class="field"
		/>
	</div>

	<div class="flex gap-2">
		<Button type="submit" disabled={saving}>
			{saving ? 'Menyimpan...' : brand ? 'Simpan Perubahan' : 'Simpan Brand'}
		</Button>
		<Button variant="ghost" href={resolve('/brands')}>Batal</Button>
	</div>
</form>
