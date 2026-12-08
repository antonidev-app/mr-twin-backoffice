<script lang="ts">
	import { resolve } from '$app/paths';
	import type { DashboardSummary } from '$lib/api/dashboard';
	import Badge from '$lib/components/Badge.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import SalesChart from '$lib/components/SalesChart.svelte';
	import { formatDate, formatPrice, orderStatusClass, orderStatusLabel } from '$lib/format';

	let { summary }: { summary: DashboardSummary } = $props();

	/** Change against the 30 days before; null when there is nothing to compare with. */
	function change(now: number, before: number) {
		return before > 0 ? Math.round(((now - before) / before) * 100) : null;
	}

	let tiles = $derived([
		{
			label: 'Penjualan 30 hari',
			value: formatPrice(summary.sales.total),
			icon: 'dashboard' as const,
			delta: change(summary.sales.total, summary.sales.previous_total),
			note: 'termasuk ongkir'
		},
		{
			label: 'Pesanan dibayar',
			value: String(summary.sales.orders),
			icon: 'orders' as const,
			delta: change(summary.sales.orders, summary.sales.previous_orders),
			note: 'tanpa yang dibatalkan'
		},
		{
			label: 'Customer',
			value: String(summary.customers.total),
			icon: 'customers' as const,
			delta: null,
			note: `${summary.customers.new} baru dalam 30 hari`
		},
		{
			label: 'Produk tayang',
			value: String(summary.catalog.published),
			icon: 'products' as const,
			delta: null,
			note: summary.catalog.without_image
				? `${summary.catalog.without_image} belum punya gambar`
				: `dari ${summary.catalog.active_items} item aktif`
		}
	]);

	let todos = $derived([
		{
			label: 'Pesanan perlu dikirim',
			count: summary.todo.to_process,
			href: `${resolve('/orders')}?status=processing`
		},
		{
			label: 'Retur menunggu keputusan',
			count: summary.todo.returns_requested,
			href: `${resolve('/returns')}?status=requested`
		},
		{
			label: 'Dana retur belum dikembalikan',
			count: summary.todo.refunds_due,
			href: `${resolve('/returns')}?status=received`
		},
		{
			label: 'Belum dicatat di Accurate',
			count: summary.todo.unrecorded,
			href: `${resolve('/orders')}?accurate=pending`
		}
	]);

	const STATUSES = [
		['pending', 'Pending'],
		['processing', 'Processing'],
		['shipped', 'Shipped'],
		['completed', 'Completed'],
		['cancelled', 'Cancelled']
	];

	let totalOrders = $derived(
		Object.values(summary.order_statuses).reduce((sum, count) => sum + Number(count), 0)
	);
</script>

<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
	{#each tiles as tile (tile.label)}
		<div class="surface p-5">
			<div class="flex items-center justify-between gap-3">
				<p class="text-sm text-zinc-600">{tile.label}</p>
				<span
					class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-50 text-accent-700"
					aria-hidden="true"
				>
					<Icon name={tile.icon} />
				</span>
			</div>
			<p class="mt-2 text-2xl font-semibold tracking-tight wrap-break-word text-zinc-900">
				{tile.value}
			</p>
			<p class="mt-1 text-xs text-zinc-500">
				{#if tile.delta !== null}
					<span class="font-semibold {tile.delta < 0 ? 'text-red-600' : 'text-accent-700'}">
						{tile.delta < 0 ? '▼' : '▲'}
						{Math.abs(tile.delta)}%
					</span>
					dari 30 hari sebelumnya ·
				{/if}
				{tile.note}
			</p>
		</div>
	{/each}
</div>

<section aria-labelledby="todo-heading">
	<h2 id="todo-heading" class="mb-3 text-sm font-semibold text-zinc-700">Perlu ditindaklanjuti</h2>
	<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
		{#each todos as todo (todo.label)}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved above, plus a query string -->
			<a
				href={todo.href}
				class="surface flex items-center gap-3 p-4 transition hover:border-accent-400 hover:shadow-lifted"
			>
				<span
					class="flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-lg font-semibold tabular-nums {todo.count
						? 'bg-warning-100 text-warning-800'
						: 'bg-accent-50 text-accent-700'}"
				>
					{todo.count || '✓'}
				</span>
				<span class="text-sm font-medium text-zinc-800">{todo.label}</span>
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/each}
	</div>
</section>

<div class="grid gap-3 xl:grid-cols-3">
	<section class="surface p-5 xl:col-span-2" aria-labelledby="sales-heading">
		<h2 id="sales-heading" class="mb-4 text-sm font-semibold text-zinc-700">
			Penjualan harian, 30 hari terakhir
		</h2>
		<SalesChart days={summary.sales.daily} />
	</section>

	<section class="surface p-5" aria-labelledby="status-heading">
		<h2 id="status-heading" class="mb-1 text-sm font-semibold text-zinc-700">Status pesanan</h2>
		<p class="mb-4 text-xs text-zinc-500">{totalOrders} pesanan sepanjang waktu</p>
		<ul class="space-y-3">
			{#each STATUSES as [status, label] (status)}
				{@const count = Number(summary.order_statuses[status] ?? 0)}
				<li>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved, plus a query string -->
					<a href="{resolve('/orders')}?status={status}" class="group block text-sm">
						<span class="mb-1 flex justify-between">
							<span class="text-zinc-700 group-hover:text-accent-700">{label}</span>
							<span class="font-medium text-zinc-900 tabular-nums">{count}</span>
						</span>
						<span class="block h-2 overflow-hidden rounded-sm bg-zinc-100">
							<span
								class="block h-full rounded-r-sm bg-accent-600"
								style="width: {totalOrders ? (count / totalOrders) * 100 : 0}%"
							></span>
						</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</li>
			{/each}
		</ul>
	</section>
</div>

<div class="grid items-start gap-3 xl:grid-cols-3">
	<section class="surface p-5 xl:col-span-2" aria-labelledby="recent-heading">
		<div class="mb-2 flex items-center justify-between gap-3">
			<h2 id="recent-heading" class="text-sm font-semibold text-zinc-700">Pesanan terbaru</h2>
			<a href={resolve('/orders')} class="row-action">Lihat semua</a>
		</div>
		{#if summary.recent_orders.length === 0}
			<p class="py-6 text-center text-sm text-zinc-500">Belum ada pesanan.</p>
		{:else}
			<ul class="divide-y divide-zinc-100">
				{#each summary.recent_orders as order (order.id)}
					<li>
						<a
							href={resolve('/orders/[id]', { id: String(order.id) })}
							class="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm hover:bg-zinc-50"
						>
							<span class="min-w-0 flex-1 basis-48">
								<span class="block font-mono font-medium text-zinc-900">{order.order_number}</span>
								<span class="block truncate text-xs text-zinc-500">
									{order.customer_name} · {formatDate(order.created_at)}
								</span>
							</span>
							<span class="font-mono text-zinc-700 tabular-nums">
								{formatPrice(order.total_amount)}
							</span>
							<Badge class={orderStatusClass(order.status)}>{orderStatusLabel(order)}</Badge>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<div class="space-y-3">
		<section class="surface p-5" aria-labelledby="top-heading">
			<h2 id="top-heading" class="mb-3 text-sm font-semibold text-zinc-700">
				Produk terlaris, 30 hari
			</h2>
			{#if summary.top_products.length === 0}
				<p class="text-sm text-zinc-500">Belum ada penjualan.</p>
			{:else}
				<ol class="space-y-3">
					{#each summary.top_products as product, i (product.item_name)}
						<li class="flex gap-3 text-sm">
							<span
								class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-xs font-semibold text-zinc-600"
							>
								{i + 1}
							</span>
							<span class="min-w-0">
								<span class="line-clamp-2 font-medium text-zinc-800">{product.item_name}</span>
								<span class="text-xs text-zinc-500">
									{product.quantity} terjual · {formatPrice(product.total)}
								</span>
							</span>
						</li>
					{/each}
				</ol>
			{/if}
		</section>

		<section class="surface p-5" aria-labelledby="stock-heading">
			<h2 id="stock-heading" class="mb-3 text-sm font-semibold text-zinc-700">
				Stok menipis (produk tayang)
			</h2>
			{#if summary.low_stock.length === 0}
				<p class="text-sm text-zinc-500">Semua produk tayang stoknya aman.</p>
			{:else}
				<ul class="space-y-2.5">
					{#each summary.low_stock as product (product.id)}
						<li class="flex items-start justify-between gap-3 text-sm">
							<a
								href={resolve('/products/[id]/edit', { id: String(product.id) })}
								class="line-clamp-2 min-w-0 text-zinc-800 hover:text-accent-700"
							>
								{product.name}
							</a>
							<span
								class="shrink-0 rounded-lg px-2 py-0.5 text-xs font-medium {product.stock > 0
									? 'bg-warning-100 text-warning-800'
									: 'bg-red-100 text-red-700'}"
							>
								{product.stock > 0 ? `sisa ${product.stock}` : 'habis'}
							</span>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	</div>
</div>
