<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Await from '$lib/components/Await.svelte';
	import BannerForm from '$lib/components/BannerForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader
		title="Edit Banner"
		back={{ href: resolve('/banners'), label: 'Kembali ke Banner' }}
	/>
	<Await promise={data.banner} inset="">
		{#snippet children(banner)}
			<BannerForm {banner} />
		{/snippet}
	</Await>
</div>
