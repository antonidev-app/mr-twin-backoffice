<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Await from '$lib/components/Await.svelte';
	import ZoneForm from '$lib/components/ZoneForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader
		title="Edit Zona"
		back={{ href: resolve('/shipping'), label: 'Kembali ke Ongkos Kirim' }}
	/>
	<Await promise={data.zone} inset="">
		{#snippet children(zone)}
			<ZoneForm {zone} />
		{/snippet}
	</Await>
</div>
