<script lang="ts">
	import type { AdminProduct } from '$lib/api/types';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { names as listBrandNames } from '$lib/api/brands';
	import { ApiError } from '$lib/api/client';
	import { aiDraft, update } from '$lib/api/products';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import CategoryInput from '$lib/components/CategoryInput.svelte';
	import ProductImageManager from '$lib/components/ProductImageManager.svelte';
	import { formatPrice, publishedClass } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { initial }: { initial: AdminProduct } = $props();

	// Writable $derived: tracks the loaded product (e.g. navigating
	// between /products/[id] pages, which SvelteKit reuses this component
	// instance for), but can also be reassigned directly after a
	// save/upload/delete to reflect the result without a full reload.
	let product = $derived(initial);

	// Prefer the saved storefront name ("Nama Tampilan") over the raw ERP name.
	let displayTitle = $derived(product.product_display?.display_name || product.name);

	let isPublished = $state(false);
	let displayName = $state('');
	let description = $state('');
	let displayCategory = $state('');
	let brand = $state('');
	let brandNames = $state<string[]>([]);
	let sortOrder = $state(0);
	let saving = $state(false);
	let drafting = $state(false);
	let aiSources = $state<string[] | null>(null);

	$effect(() => {
		const curation = product.product_display;
		isPublished = curation?.is_published ?? false;
		displayName = curation?.display_name ?? '';
		description = curation?.description ?? '';
		displayCategory = curation?.display_category ?? '';
		brand = curation?.brand ?? '';
		sortOrder = curation?.sort_order ?? 0;
	});

	onMount(() => {
		// Suggestions only: the field still works without them.
		listBrandNames(auth.token!)
			.then((result) => (brandNames = result.data))
			.catch(() => {});
	});

	async function save(e: SubmitEvent) {
		e.preventDefault();
		saving = true;

		try {
			const result = await update(
				product.id,
				{
					is_published: isPublished,
					display_name: displayName || null,
					description: description || null,
					display_category: displayCategory || null,
					brand: brand || null,
					sort_order: sortOrder
				},
				auth.token!
			);
			product = result.data;
			aiSources = null;
			toast.show('Perubahan disimpan.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan perubahan.', 'error');
		} finally {
			saving = false;
		}
	}

	async function runAiDraft() {
		drafting = true;
		try {
			const draft = await aiDraft(product.id, auth.token!);
			displayName = draft.display_name;
			description = draft.description;
			displayCategory = draft.display_category;
			brand = draft.brand;
			aiSources = draft.sources;
			toast.show('Draft AI siap, review sebelum menyimpan.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menghasilkan draft AI.', 'error');
		} finally {
			drafting = false;
		}
	}
</script>

<svelte:head>
	<title>{displayTitle} — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<div class="mx-auto">
		<a
			href={resolve('/products')}
			class="mb-4 inline-block text-sm text-zinc-500 transition hover:text-accent-700"
		>
			&larr; Kembali ke Produk
		</a>

		<div class="mb-6 flex items-start justify-between gap-4">
			<div>
				<h1 class="mb-1 text-2xl font-semibold tracking-tight text-zinc-900">{product.name}</h1>
				<p class="font-mono text-sm text-zinc-500">SKU {product.sku ?? '—'}</p>
			</div>
			<Badge class={publishedClass(product.product_display?.is_published ?? false)}>
				{product.product_display?.is_published ? 'Published' : 'Draft'}
			</Badge>
		</div>

		<div class="surface mb-6 p-6">
			<h2 class="mb-3 text-sm font-semibold text-zinc-700">Data Accurate (read-only)</h2>
			<div class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
				<div>
					<p class="text-xs text-zinc-500">Nama</p>
					<p class="font-medium text-zinc-900">{product.name}</p>
				</div>
				<div>
					<p class="text-xs text-zinc-500">SKU</p>
					<p class="font-mono font-medium text-zinc-900">{product.sku ?? '—'}</p>
				</div>
				<div>
					<p class="text-xs text-zinc-500">Harga</p>
					<p class="font-mono font-medium text-zinc-900 tabular-nums">
						{formatPrice(product.unit_price)}
					</p>
				</div>
				<div>
					<p class="text-xs text-zinc-500">Stok</p>
					<p class="font-mono font-medium text-zinc-900 tabular-nums">{product.stock}</p>
				</div>
				<div>
					<p class="text-xs text-zinc-500">Tipe</p>
					<p class="font-medium text-zinc-900">{product.item_type ?? '—'}</p>
				</div>
				<div>
					<p class="text-xs text-zinc-500">Status Item</p>
					<p class="font-medium text-zinc-900">{product.suspended ? 'Nonaktif' : 'Aktif'}</p>
				</div>
			</div>
		</div>

		{#if product.tier_prices && product.tier_prices.length > 0}
			<div class="surface mb-6 p-6">
				<h2 class="mb-3 text-sm font-semibold text-zinc-700">
					Harga per Tier (read-only, dari Accurate)
				</h2>
				<div class="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
					{#each product.tier_prices as tierPrice (tierPrice.price_category)}
						<div class="rounded-lg bg-zinc-50 p-3">
							<p class="text-xs text-zinc-500">{tierPrice.price_category ?? 'Tanpa nama'}</p>
							<p class="font-mono font-medium text-zinc-900 tabular-nums">
								{formatPrice(tierPrice.price)}
							</p>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<form onsubmit={save} class="surface mb-6 space-y-4 p-6">
			<div class="flex items-center justify-between gap-4">
				<h2 class="text-sm font-semibold text-zinc-700">Kurasi Storefront</h2>
				<Button type="button" disabled={drafting} onclick={runAiDraft} variant="outline">
					{drafting ? 'Menghasilkan draft...' : '✨ Draft dengan AI'}
				</Button>
			</div>

			<label class="flex items-center gap-2 text-sm text-zinc-700">
				<input type="checkbox" bind:checked={isPublished} class="accent-accent-600" />
				Tampilkan di storefront (published)
			</label>

			<div>
				<label for="display_name" class="mb-1.5 block text-sm font-medium text-zinc-700"
					>Nama Tampilan (opsional)</label
				>
				<input
					id="display_name"
					type="text"
					bind:value={displayName}
					placeholder={product.name}
					class="field"
				/>
			</div>

			<div>
				<label for="description" class="mb-1.5 block text-sm font-medium text-zinc-700"
					>Deskripsi</label
				>
				<textarea id="description" rows="7" bind:value={description} class="field"></textarea>
				{#if aiSources && aiSources.length > 0}
					<div class="mt-1 text-xs text-zinc-500">
						Sumber referensi AI:
						{#each aiSources as url, i (url)}
							<!-- eslint-disable svelte/no-navigation-without-resolve -- external AI-supplied source URL, not a SvelteKit route -->
							<!-- prettier-ignore -->
							{i > 0 ? ', ' : ' '}<a
								href={url}
								target="_blank"
								rel="noopener noreferrer"
								class="break-all underline hover:text-accent-700">{url}</a
							>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{/each}
					</div>
				{/if}
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div>
					<label for="display_category" class="mb-1.5 block text-sm font-medium text-zinc-700"
						>Kategori Storefront</label
					>
					<CategoryInput id="display_category" bind:value={displayCategory} />
				</div>
				<div>
					<label for="brand" class="mb-1.5 block text-sm font-medium text-zinc-700">Brand</label>
					<input
						id="brand"
						type="text"
						list="brand-names"
						autocomplete="off"
						maxlength="100"
						bind:value={brand}
						class="field"
					/>
					<datalist id="brand-names">
						{#each brandNames as option (option)}
							<option value={option}></option>
						{/each}
					</datalist>
				</div>
			</div>

			<div>
				<label for="sort_order" class="mb-1.5 block text-sm font-medium text-zinc-700"
					>Urutan Tampil</label
				>
				<input id="sort_order" type="number" bind:value={sortOrder} class="field w-32" />
			</div>

			<Button type="submit" disabled={saving}>
				{saving ? 'Menyimpan...' : 'Simpan Perubahan'}
			</Button>
		</form>

		<ProductImageManager
			productId={product.id}
			productName={displayTitle}
			images={product.product_display?.images ?? []}
			token={auth.token!}
			onchange={(updated) => (product = updated)}
		/>
	</div>
</div>
