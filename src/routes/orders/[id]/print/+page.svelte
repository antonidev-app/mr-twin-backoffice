<script lang="ts">
	import Await from '$lib/components/Await.svelte';
	import DeliveryNote from '$lib/components/views/DeliveryNote.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Await promise={data.order}>
	{#snippet children(order)}
		<DeliveryNote initial={order} />
	{/snippet}
</Await>
