<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import ZoneForm from '$lib/components/ZoneForm.svelte';
</script>

<div class="page">
	<PageHeader
		title="Tambah Zona"
		back={{ href: resolve('/shipping'), label: 'Kembali ke Ongkos Kirim' }}
	/>
	<ZoneForm />
</div>
