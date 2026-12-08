<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Badge from '$lib/components/Badge.svelte';
	import CategoryInput from '$lib/components/CategoryInput.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { formatPrice, publishedClass } from '$lib/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const columns = [
		{ key: 'name', label: 'Nama' },
		{ key: 'sku', label: 'SKU' },
		{ key: 'price', label: 'Harga' },
		{ key: 'stock', label: 'Stok' },
		{ key: 'category', label: 'Kategori' },
		{ key: 'status', label: 'Status' },
		{ key: 'actions', label: 'Aksi' }
	];
</script>

<svelte:head>
	<title>Produk — Mr. Twin Admin</title>
</svelte:head>

<div class="page">
	<PageHeader title="Produk" subtitle="{data.products.meta.total} item tersinkron dari Accurate" />

	<FilterBar>
		<input
			type="search"
			name="q"
			placeholder="Cari nama atau SKU..."
			aria-label="Cari produk"
			class="field flex-1 basis-56"
		/>
		<select name="is_published" aria-label="Status publikasi" class="field w-auto">
			<option value="">Semua publikasi</option>
			<option value="true">Published</option>
			<option value="false">Belum Published</option>
		</select>
		<select name="suspended" aria-label="Status item" data-default="false" class="field w-auto">
			<option value="false">Item aktif</option>
			<option value="true">Item nonaktif</option>
			<option value="all">Semua item</option>
		</select>
		<div class="basis-56">
			<CategoryInput
				id="category"
				name="category"
				placeholder="Kategori Accurate"
				value={page.url.searchParams.get('category') ?? ''}
			/>
		</div>
	</FilterBar>

	<DataTable {columns} rows={data.products.data} empty="Tidak ada produk ditemukan.">
		{#snippet cell(product, key)}
			{#if key === 'name'}
				<span class="font-medium text-zinc-800 md:line-clamp-2 md:max-w-xs">{product.name}</span>
			{:else if key === 'sku'}
				<span class="font-mono text-zinc-500">{product.sku ?? '—'}</span>
			{:else if key === 'price'}
				{#if product.tier_prices && product.tier_prices.length > 0}
					<ul class="space-y-0.5 text-xs">
						{#each product.tier_prices as tierPrice (tierPrice.price_category)}
							<li class="md:whitespace-nowrap">
								<span class="text-zinc-500">{tierPrice.price_category ?? 'Tanpa nama'}</span>
								<span class="ml-1 font-mono text-sm tabular-nums">
									{formatPrice(tierPrice.price)}
								</span>
							</li>
						{/each}
					</ul>
				{:else if product.unit_price > 0}
					<span class="font-mono tabular-nums">{formatPrice(product.unit_price)}</span>
				{:else}
					<span class="text-zinc-400" title="Harga belum diambil dari Accurate">—</span>
				{/if}
			{:else if key === 'stock'}
				<span class="font-mono text-zinc-700 tabular-nums">{product.stock}</span>
			{:else if key === 'category'}
				<span class="text-zinc-500">
					{product.product_display?.display_category ?? product.category ?? '—'}
				</span>
			{:else if key === 'status'}
				<Badge class={publishedClass(product.product_display?.is_published ?? false)}>
					{product.product_display?.is_published ? 'Published' : 'Draft'}
				</Badge>
			{:else}
				<a href={resolve('/products/[id]/edit', { id: String(product.id) })} class="row-action">
					Edit
				</a>
			{/if}
		{/snippet}
	</DataTable>

	<Pagination meta={data.products.meta} />
</div>
