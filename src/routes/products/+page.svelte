<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Badge from '$lib/components/Badge.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import Button from '$lib/components/Button.svelte';
	import CategoryInput from '$lib/components/CategoryInput.svelte';
	import { formatPrice, publishedClass } from '$lib/format';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let q = $state('');
	let isPublished = $state('');
	let suspended = $state('false');
	let category = $state('');

	$effect(() => {
		q = data.filters.q ?? '';
		isPublished = data.filters.is_published === undefined ? '' : String(data.filters.is_published);
		suspended = data.suspendedParam;
		category = data.filters.category ?? '';
	});

	function applyFilters(e: SubmitEvent) {
		e.preventDefault();
		const params = new SvelteURLSearchParams();
		if (q) params.set('q', q);
		if (isPublished) params.set('is_published', isPublished);
		params.set('suspended', suspended);
		if (category.trim()) params.set('category', category.trim());
		goto(resolve(`/products?${params.toString()}`));
	}

	function goToPage(pageNumber: number) {
		const params = new SvelteURLSearchParams();
		if (q) params.set('q', q);
		if (isPublished) params.set('is_published', isPublished);
		params.set('suspended', suspended);
		if (category.trim()) params.set('category', category.trim());
		params.set('page', String(pageNumber));
		goto(resolve(`/products?${params.toString()}`));
	}
</script>

<svelte:head>
	<title>Produk — Mr. Twin Admin</title>
</svelte:head>

<div class="px-8 py-8">
	<h1 class="mb-1 text-2xl font-semibold tracking-tight text-zinc-900">Produk</h1>
	<p class="mb-6 text-sm text-zinc-500">{data.products.meta.total} item tersinkron dari Accurate</p>

	<form
		onsubmit={applyFilters}
		class="mb-6 flex flex-wrap items-end gap-3 rounded-3xl bg-white p-4 shadow-resting"
	>
		<div class="flex-1 basis-48">
			<label for="q" class="mb-1 block text-xs font-medium text-zinc-500">Cari</label>
			<input id="q" type="text" placeholder="Nama atau SKU..." bind:value={q} class="field" />
		</div>
		<div>
			<label for="is_published" class="mb-1 block text-xs font-medium text-zinc-500">Status</label>
			<select id="is_published" bind:value={isPublished} class="field w-auto">
				<option value="">Semua</option>
				<option value="true">Published</option>
				<option value="false">Belum Published</option>
			</select>
		</div>
		<div>
			<label for="suspended" class="mb-1 block text-xs font-medium text-zinc-500">Status Item</label
			>
			<select id="suspended" bind:value={suspended} class="field w-auto">
				<option value="false">Aktif</option>
				<option value="true">Nonaktif</option>
				<option value="all">Semua</option>
			</select>
		</div>
		<div class="basis-56">
			<label for="category" class="mb-1 block text-xs font-medium text-zinc-500"
				>Kategori Accurate</label
			>
			<CategoryInput id="category" bind:value={category} />
		</div>
		<Button type="submit" variant="dark">Terapkan</Button>
	</form>

	{#if data.products.data.length === 0}
		<p class="text-sm text-zinc-500">Tidak ada produk ditemukan.</p>
	{:else}
		<div class="overflow-x-auto rounded-3xl bg-white shadow-resting">
			<table class="w-full text-left text-sm">
				<thead>
					<tr class="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500">
						<th class="px-4 py-2.5 font-medium">Nama</th>
						<th class="px-4 py-2.5 font-medium">SKU</th>
						<th class="px-4 py-2.5 font-medium">Harga</th>
						<th class="px-4 py-2.5 font-medium">Stok</th>
						<th class="px-4 py-2.5 font-medium">Kategori</th>
						<th class="px-4 py-2.5 font-medium">Status</th>
						<th class="px-4 py-2.5"></th>
					</tr>
				</thead>
				<tbody>
					{#each data.products.data as product (product.id)}
						<tr class="border-b border-zinc-100 transition last:border-0 hover:bg-zinc-50">
							<td class="max-w-xs truncate px-4 py-3 font-medium text-zinc-800">{product.name}</td>
							<td class="px-4 py-3 font-mono text-zinc-500">{product.sku ?? '—'}</td>
							<td class="px-4 py-3 text-zinc-700">
								{#if product.tier_prices && product.tier_prices.length > 0}
									<ul class="space-y-0.5 text-xs">
										{#each product.tier_prices as tierPrice (tierPrice.price_category)}
											<li class="whitespace-nowrap">
												<span class="text-zinc-500">{tierPrice.price_category ?? 'Tanpa nama'}</span
												>
												<span class="ml-1 font-mono text-sm tabular-nums"
													>{formatPrice(tierPrice.price)}</span
												>
											</li>
										{/each}
									</ul>
								{:else if product.unit_price > 0}
									<span class="font-mono tabular-nums">{formatPrice(product.unit_price)}</span>
								{:else}
									<span class="text-zinc-400" title="Harga belum diambil dari Accurate">—</span>
								{/if}
							</td>
							<td class="px-4 py-3 font-mono text-zinc-700 tabular-nums">{product.stock}</td>
							<td class="px-4 py-3 text-zinc-500">
								{product.product_display?.display_category ?? product.category ?? '—'}
							</td>
							<td class="px-4 py-3">
								<Badge class={publishedClass(product.product_display?.is_published ?? false)}>
									{product.product_display?.is_published ? 'Published' : 'Draft'}
								</Badge>
							</td>
							<td class="px-4 py-3 text-right">
								<a
									href={resolve('/products/[id]', { id: String(product.id) })}
									class="text-sm font-medium text-accent-700 hover:underline"
								>
									Edit
								</a>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<Pagination meta={data.products.meta} onNavigate={goToPage} />
	{/if}
</div>
