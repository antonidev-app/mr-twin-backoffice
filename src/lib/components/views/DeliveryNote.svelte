<script lang="ts">
	import type { AdminOrder } from '$lib/api/types';
	import { resolve } from '$app/paths';
	import Button from '$lib/components/Button.svelte';
	import { formatDate } from '$lib/format';

	let { initial }: { initial: AdminOrder } = $props();

	let order = $derived(initial);
	// Orders from before branches existed have none.
	let sender = $derived(order.branch_name ? `Mr. Twin — ${order.branch_name}` : 'Mr. Twin');
	let senderAddress = $derived(
		[order.branch?.address, order.branch?.city, order.branch?.phone].filter(Boolean).join(', ')
	);
</script>

<svelte:head>
	<title>Surat Jalan {order.order_number}</title>
</svelte:head>

<div class="page">
	<div class="mb-4 flex items-center justify-between print:hidden">
		<a
			href={resolve('/orders/[id]', { id: String(order.id) })}
			class="text-sm text-zinc-500 hover:text-accent-700"
		>
			&larr; Kembali ke Pesanan
		</a>
		<Button onclick={() => window.print()}>Cetak</Button>
	</div>

	<section class="rounded-lg bg-white p-6 text-sm text-zinc-900 print:rounded-none print:p-0">
		<div class="mb-4 flex justify-between border-b border-zinc-900 pb-3">
			<div>
				<h1 class="text-lg font-bold">Surat Jalan</h1>
				<p>{sender}</p>
				{#if senderAddress}
					<p class="text-xs">{senderAddress}</p>
				{/if}
			</div>
			<div class="text-right">
				<p class="font-mono font-semibold">{order.order_number}</p>
				<p>{formatDate(order.created_at)}</p>
			</div>
		</div>

		{#if order.company_name}
			<p class="font-semibold">{order.company_name}</p>
		{/if}
		<p class="font-semibold">{order.shipping_name} · {order.shipping_phone}</p>
		<p class="mb-4 whitespace-pre-line">{order.shipping_address}</p>

		<table class="mb-8 w-full text-left">
			<thead>
				<tr class="border-b border-zinc-900">
					<th class="py-1.5">SKU</th>
					<th class="py-1.5">Barang</th>
					<th class="py-1.5 text-right">Jumlah</th>
				</tr>
			</thead>
			<tbody>
				{#each order.items as item (item.sku)}
					<tr class="border-b border-zinc-200">
						<td class="py-1.5 font-mono">{item.sku ?? '—'}</td>
						<td class="py-1.5">{item.item_name}</td>
						<td class="py-1.5 text-right tabular-nums">{item.quantity}</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<div class="grid grid-cols-2 gap-8 text-center">
			<p class="pt-16">( Pengirim )</p>
			<p class="pt-16">( Penerima )</p>
		</div>
	</section>

	<section class="mt-6 max-w-md break-inside-avoid border-2 border-zinc-900 bg-white p-4">
		<p class="text-xs">KEPADA</p>
		<p class="text-lg font-bold">{order.shipping_name}</p>
		<p>{order.shipping_phone}</p>
		<p class="whitespace-pre-line">{order.shipping_address}</p>
		<div class="mt-3 border-t border-zinc-900 pt-2 text-sm">
			<p>Pengirim: {sender}</p>
			{#if senderAddress}
				<p class="text-xs">{senderAddress}</p>
			{/if}
			<p class="font-mono">{order.order_number}</p>
			{#if order.courier}
				<p>{order.courier} {order.tracking_number ?? ''}</p>
			{/if}
		</div>
	</section>
</div>
