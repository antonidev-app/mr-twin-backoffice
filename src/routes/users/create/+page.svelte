<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Await from '$lib/components/Await.svelte';
	import UserForm from '$lib/components/UserForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title="Tambah Akun" back={{ href: resolve('/users'), label: 'Kembali ke Akun' }} />
	<Await promise={data.branches} inset="">
		{#snippet children(branches)}
			<UserForm {branches} />
		{/snippet}
	</Await>
</div>
