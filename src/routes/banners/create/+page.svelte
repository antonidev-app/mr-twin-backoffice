<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import BannerForm from '$lib/components/BannerForm.svelte';
</script>

<div class="page">
	<PageHeader
		title="Tambah Banner"
		back={{ href: resolve('/banners'), label: 'Kembali ke Banner' }}
	/>
	<BannerForm />
</div>
