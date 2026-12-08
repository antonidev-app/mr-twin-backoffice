<!--
	Detail and edit pages: `load` hands over the promise without waiting for it, so
	the page opens at once and shows the loader here.
-->
<script lang="ts" generics="T">
	import { invalidateAll } from '$app/navigation';
	import { ApiError } from '$lib/api/client';
	import Button from '$lib/components/Button.svelte';
	import Loader from '$lib/components/Loader.svelte';
	import type { Snippet } from 'svelte';

	let {
		promise,
		children,
		inset = 'page'
	}: {
		promise: Promise<T>;
		children: Snippet<[T]>;
		/** Padding for the loader and error; empty when the caller already has it. */
		inset?: string;
	} = $props();

	function message(error: unknown) {
		return error instanceof ApiError && error.status === 404
			? 'Data tidak ditemukan.'
			: 'Tidak bisa memuat data saat ini.';
	}
</script>

{#await promise}
	<div class={inset}><Loader /></div>
{:then value}
	{@render children(value)}
{:catch error}
	<div class={inset}>
		<div role="alert" class="surface flex flex-col items-center gap-4 px-6 py-12 text-center">
			<p class="text-sm text-zinc-600">{message(error)}</p>
			<Button variant="outline" onclick={() => invalidateAll()}>Coba lagi</Button>
		</div>
	</div>
{/await}
