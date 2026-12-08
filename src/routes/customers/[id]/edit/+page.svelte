<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Await from '$lib/components/Await.svelte';
	import CustomerForm from '$lib/components/CustomerForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader
		title="Edit Customer"
		back={{ href: resolve('/customers'), label: 'Kembali ke Customer' }}
	/>
	<Await promise={data.record} inset="">
		{#snippet children(record)}
			<CustomerForm customer={record.customer} priceCategories={record.priceCategories} />
		{/snippet}
	</Await>
</div>
