<script lang="ts">
	import { resolve } from '$app/paths';
	import Await from '$lib/components/Await.svelte';
	import BrandForm from '$lib/components/BrandForm.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title="Edit Brand" back={{ href: resolve('/brands'), label: 'Kembali ke Brand' }} />
	<Await promise={data.brand} inset="">
		{#snippet children(brand)}
			<BrandForm {brand} />
		{/snippet}
	</Await>
</div>
