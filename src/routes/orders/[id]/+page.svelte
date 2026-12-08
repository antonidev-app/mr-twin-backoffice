<script lang="ts">
	import Await from '$lib/components/Await.svelte';
	import OrderDetail from '$lib/components/views/OrderDetail.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Await promise={data.order}>
	{#snippet children(order)}
		<OrderDetail initial={order} />
	{/snippet}
</Await>
