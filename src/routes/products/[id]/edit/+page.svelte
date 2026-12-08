<script lang="ts">
	import Await from '$lib/components/Await.svelte';
	import ProductEditor from '$lib/components/views/ProductEditor.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Await promise={data.product}>
	{#snippet children(product)}
		<ProductEditor initial={product} />
	{/snippet}
</Await>
