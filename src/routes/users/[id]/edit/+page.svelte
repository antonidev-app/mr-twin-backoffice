<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Await from '$lib/components/Await.svelte';
	import UserForm from '$lib/components/UserForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title="Edit Akun" back={{ href: resolve('/users'), label: 'Kembali ke Akun' }} />
	<Await promise={data.record} inset="">
		{#snippet children(record)}
			<UserForm user={record.user} branches={record.branches} />
		{/snippet}
	</Await>
</div>
