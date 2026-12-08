<!--
	Printable proof of purchase (not a tax invoice). The same file lives in
	mr-twin-web and mr-twin-backoffice: change both together.
-->
<script lang="ts">
	import { formatPrice } from '$lib/format';

	type InvoiceOrder = {
		order_number: string;
		created_at: string;
		paid_at: string | null;
		payment_method: string | null;
		fulfillment_method: string;
		seller: { name: string; address: string | null };
		branch_name: string | null;
		branch?: { address: string | null; city: string | null; phone: string | null } | null;
		company_name?: string | null;
		tax_id?: string | null;
		shipping_name: string;
		shipping_phone: string;
		shipping_address: string | null;
		shipping_zone_name: string | null;
		shipping_cost: number;
		total_amount: number;
		items: {
			id: number;
			sku: string | null;
			item_name: string;
			quantity: number;
			unit_price: number;
			subtotal: number;
		}[];
	};

	let { order }: { order: InvoiceOrder } = $props();

	let branchAddress = $derived(
		[order.branch?.address, order.branch?.city, order.branch?.phone].filter(Boolean).join(', ')
	);
	let goodsTotal = $derived(order.items.reduce((sum, item) => sum + item.subtotal, 0));

	function date(value: string): string {
		return new Date(value).toLocaleDateString('id-ID', { dateStyle: 'long' });
	}
</script>

<section class="rounded-lg bg-white p-6 text-sm text-zinc-900 print:rounded-none print:p-0">
	<div class="mb-5 flex justify-between gap-6 border-b border-zinc-900 pb-4">
		<div>
			<p class="text-lg font-bold">{order.seller.name}</p>
			{#if order.seller.address}
				<p class="text-xs">{order.seller.address}</p>
			{/if}
			{#if order.branch_name}
				<p class="mt-2 font-medium">{order.branch_name}</p>
				{#if branchAddress}
					<p class="max-w-sm text-xs">{branchAddress}</p>
				{/if}
			{/if}
		</div>
		<div class="text-right">
			<h1 class="text-2xl font-bold tracking-wide">INVOICE</h1>
			<p class="font-mono font-semibold">{order.order_number}</p>
			<p>{date(order.created_at)}</p>
			<p class="mt-2 inline-block border-2 border-zinc-900 px-3 py-0.5 font-bold">LUNAS</p>
		</div>
	</div>

	<div class="mb-5 flex justify-between gap-6">
		<div>
			<p class="text-xs text-zinc-500">Ditagihkan kepada</p>
			{#if order.company_name}
				<p class="font-semibold">{order.company_name}</p>
				{#if order.tax_id}
					<p>NPWP {order.tax_id}</p>
				{/if}
			{/if}
			<p class={order.company_name ? '' : 'font-semibold'}>{order.shipping_name}</p>
			<p>{order.shipping_phone}</p>
			{#if order.shipping_address}
				<p class="max-w-sm whitespace-pre-line">{order.shipping_address}</p>
			{/if}
		</div>
		<div class="text-right">
			<p class="text-xs text-zinc-500">Pembayaran</p>
			{#if order.paid_at}
				<p>{date(order.paid_at)}</p>
			{/if}
			{#if order.payment_method}
				<p class="capitalize">{order.payment_method.replaceAll('_', ' ')}</p>
			{/if}
			<p>{order.fulfillment_method === 'pickup' ? 'Ambil di toko' : 'Dikirim'}</p>
		</div>
	</div>

	<table class="w-full text-left">
		<thead>
			<tr class="border-b border-zinc-900">
				<th class="py-1.5 pr-3">Barang</th>
				<th class="py-1.5 pr-3 text-right">Jumlah</th>
				<th class="py-1.5 pr-3 text-right">Harga</th>
				<th class="py-1.5 text-right">Subtotal</th>
			</tr>
		</thead>
		<tbody>
			{#each order.items as item (item.id)}
				<tr class="break-inside-avoid border-b border-zinc-200">
					<td class="py-1.5 pr-3">
						{item.item_name}
						{#if item.sku}
							<span class="block font-mono text-xs text-zinc-500">{item.sku}</span>
						{/if}
					</td>
					<td class="py-1.5 pr-3 text-right tabular-nums">{item.quantity}</td>
					<td class="py-1.5 pr-3 text-right tabular-nums">{formatPrice(item.unit_price)}</td>
					<td class="py-1.5 text-right tabular-nums">{formatPrice(item.subtotal)}</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<dl class="mt-3 ml-auto max-w-xs break-inside-avoid space-y-1">
		<div class="flex justify-between">
			<dt>Subtotal barang</dt>
			<dd class="tabular-nums">{formatPrice(goodsTotal)}</dd>
		</div>
		{#if order.shipping_zone_name}
			<div class="flex justify-between">
				<dt>Ongkos kirim ({order.shipping_zone_name})</dt>
				<dd class="tabular-nums">{formatPrice(order.shipping_cost)}</dd>
			</div>
		{/if}
		<div class="flex justify-between border-t border-zinc-900 pt-1 text-base font-bold">
			<dt>Total</dt>
			<dd class="tabular-nums">{formatPrice(order.total_amount)}</dd>
		</div>
	</dl>

	<p class="mt-8 text-xs text-zinc-500">Invoice ini adalah bukti pembelian, bukan faktur pajak.</p>
</section>
