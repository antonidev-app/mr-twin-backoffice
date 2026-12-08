<script lang="ts">
	import { resolve } from '$app/paths';
	import BrandForm from '$lib/components/BrandForm.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
</script>

<div class="page">
	<PageHeader title="Tambah Brand" back={{ href: resolve('/brands'), label: 'Kembali ke Brand' }} />
	<BrandForm />
</div>
