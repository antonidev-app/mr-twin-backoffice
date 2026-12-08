<script lang="ts">
	import type { AdminOrder } from '$lib/api/types';
	import { resolve } from '$app/paths';
	import Button from '$lib/components/Button.svelte';
	import Invoice from '$lib/components/Invoice.svelte';

	let { initial }: { initial: AdminOrder } = $props();

	let order = $derived(initial);
	let paid = $derived(order.payment_status === 'paid' && order.status !== 'cancelled');
</script>

<svelte:head>
	<title>Invoice {order.order_number}</title>
</svelte:head>

<div class="page">
	<div class="mb-4 flex items-center justify-between print:hidden">
		<a
			href={resolve('/orders/[id]', { id: String(order.id) })}
			class="text-sm text-zinc-500 hover:text-accent-700"
		>
			&larr; Kembali ke Pesanan
		</a>
		{#if paid}
			<Button onclick={() => window.print()}>Cetak / Simpan PDF</Button>
		{/if}
	</div>

	{#if paid}
		<Invoice {order} />
	{:else}
		<p class="rounded-lg bg-white p-6 text-sm text-zinc-500">
			Invoice tersedia setelah pesanan dibayar.
		</p>
	{/if}
</div>
