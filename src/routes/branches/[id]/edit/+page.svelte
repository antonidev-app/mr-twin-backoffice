<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Await from '$lib/components/Await.svelte';
	import BranchForm from '$lib/components/BranchForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader
		title="Edit Cabang"
		back={{ href: resolve('/branches'), label: 'Kembali ke Cabang' }}
	/>
	<Await promise={data.branch} inset="">
		{#snippet children(branch)}
			<BranchForm {branch} />
		{/snippet}
	</Await>
</div>
