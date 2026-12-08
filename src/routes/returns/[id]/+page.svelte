<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Await from '$lib/components/Await.svelte';
	import ReturnCard from '$lib/components/ReturnCard.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader
		title="Detail Retur"
		back={{ href: resolve('/returns'), label: 'Kembali ke Retur' }}
	/>
	<Await promise={data.entry} inset="">
		{#snippet children(entry)}
			<ReturnCard initial={entry} />
		{/snippet}
	</Await>
</div>
