<!--
	Filters that live in the URL. Give each control a `name`: search boxes apply
	while typing, everything else on change. `data-default` is the value shown
	when the URL does not name one.
-->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	let { children }: { children: Snippet } = $props();

	let form = $state<HTMLFormElement>();
	let timer: ReturnType<typeof setTimeout> | undefined;

	function apply() {
		clearTimeout(timer);
		if (!form) return;

		// Built from scratch, so a new filter starts again at page 1.
		const params = new SvelteURLSearchParams();
		for (const [name, value] of new FormData(form)) {
			if (String(value).trim()) params.set(name, String(value).trim());
		}

		const current = new SvelteURLSearchParams(page.url.search);
		current.delete('page');
		if (params.toString() === current.toString()) return;

		const query = params.toString();
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- same page, new query string
		goto(`${page.url.pathname}${query && `?${query}`}`, {
			keepFocus: true,
			noScroll: true,
			replaceState: true
		});
	}

	function onInput(e: Event) {
		if (!(e.target instanceof HTMLInputElement) || e.target.type !== 'search') return;
		clearTimeout(timer);
		timer = setTimeout(apply, 400);
	}

	// Follow the URL (back button, menu link) without overwriting what is being typed.
	$effect(() => {
		const params = page.url.searchParams;
		for (const el of form?.elements ?? []) {
			if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement)) continue;
			if (!el.name || el === document.activeElement) continue;
			el.value = params.get(el.name) ?? el.dataset.default ?? '';
		}
	});

	$effect(() => () => clearTimeout(timer));
</script>

<form
	bind:this={form}
	role="search"
	onsubmit={(e) => {
		e.preventDefault();
		apply();
	}}
	oninput={onInput}
	onchange={apply}
	class="mb-4 flex flex-wrap items-end gap-3"
>
	{@render children()}
</form>
