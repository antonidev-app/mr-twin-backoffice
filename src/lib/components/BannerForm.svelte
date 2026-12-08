<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { create, update } from '$lib/api/banners';
	import { ApiError } from '$lib/api/client';
	import type { AdminBanner } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import ImageDropzone from '$lib/components/ImageDropzone.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { banner }: { banner?: AdminBanner } = $props();

	// The same limits as the API.
	const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
	const MAX_BYTES = 4 * 1024 * 1024;

	let title = $derived(banner?.title ?? '');
	let linkUrl = $derived(banner?.link_url ?? '');
	let isActive = $derived(banner?.is_active ?? true);
	let sortOrder = $derived(banner?.sort_order ?? 0);
	let image = $state<File | null>(null);
	let preview = $state<string | null>(null);
	let saving = $state(false);

	let shown = $derived(preview ?? banner?.image ?? null);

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
			toast.show('Gunakan gambar JPG, PNG, WebP, atau GIF.', 'error');
		} else if (file.size > MAX_BYTES) {
			toast.show('Ukuran gambar maksimal 4 MB.', 'error');
		} else {
			image = file;
		}
	}

	async function save(e: SubmitEvent) {
		e.preventDefault();
		if (!banner && !image) {
			toast.show('Gambar wajib diunggah.', 'error');
			return;
		}

		saving = true;
		const payload = {
			title,
			link_url: linkUrl,
			is_active: isActive,
			sort_order: sortOrder,
			image
		};

		try {
			if (banner) await update(banner.id, payload, auth.token!);
			else await create(payload, auth.token!);
			toast.show(banner ? 'Perubahan disimpan.' : 'Banner ditambahkan.');
			await goto(resolve('/banners'));
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan banner.', 'error');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>{banner ? banner.title : 'Tambah Banner'} — Mr. Twin Admin</title>
</svelte:head>

<form onsubmit={save} class="surface space-y-4 p-6">
	<div>
		<label for="title" class="mb-1.5 block text-sm font-medium text-zinc-700">Judul</label>
		<input id="title" type="text" required maxlength="255" bind:value={title} class="field" />
	</div>

	<div>
		<label for="link_url" class="mb-1.5 block text-sm font-medium text-zinc-700">
			Link Tujuan (opsional)
		</label>
		<input id="link_url" type="text" placeholder="https://..." bind:value={linkUrl} class="field" />
	</div>

	<div>
		<label for="sort_order" class="mb-1.5 block text-sm font-medium text-zinc-700">
			Urutan Tampil
		</label>
		<input id="sort_order" type="number" bind:value={sortOrder} class="field w-32" />
	</div>

	<label class="flex items-center gap-2 text-sm text-zinc-700">
		<input type="checkbox" bind:checked={isActive} class="accent-accent-600" />
		Aktif
	</label>

	<div class="space-y-2">
		<p class="text-sm font-medium text-zinc-700">Gambar</p>
		{#if shown}
			<img
				src={shown}
				alt="Pratinjau banner"
				class="aspect-21/6 w-full rounded-lg border border-zinc-200 object-cover"
			/>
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
		{/if}
		<ImageDropzone
			onfiles={pick}
			hint="JPG, PNG, WebP, atau GIF, maksimal 4 MB"
			accept={TYPES.join(',')}
			multiple={false}
			large={!shown}
		/>
	</div>

	<div class="flex gap-2">
		<Button type="submit" disabled={saving}>
			{saving ? 'Menyimpan...' : banner ? 'Simpan Perubahan' : 'Simpan Banner'}
		</Button>
		<Button variant="ghost" href={resolve('/banners')}>Batal</Button>
	</div>
</form>
