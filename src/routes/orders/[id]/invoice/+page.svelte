<script lang="ts">
	import Await from '$lib/components/Await.svelte';
	import OrderInvoice from '$lib/components/views/OrderInvoice.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Await promise={data.order}>
	{#snippet children(order)}
		<OrderInvoice initial={order} />
	{/snippet}
</Await>
