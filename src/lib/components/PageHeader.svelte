<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		subtitle,
		back,
		actions
	}: {
		title: string;
		subtitle?: string;
		/** `href` must already be passed through resolve(). */
		back?: { href: string; label: string };
		actions?: Snippet;
	} = $props();
</script>

{#if back}
	<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved at the call site -->
	<a
		href={back.href}
		class="mb-3 inline-block text-sm text-zinc-600 transition hover:text-accent-700"
	>
		&larr; {back.label}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{/if}

<div class="mb-5 flex flex-wrap items-start justify-between gap-3">
	<div class="min-w-0">
		<h1 class="text-2xl font-semibold tracking-tight wrap-break-word text-zinc-900">{title}</h1>
		{#if subtitle}
			<p class="mt-1 text-sm text-zinc-600">{subtitle}</p>
		{/if}
	</div>
	{@render actions?.()}
</div>
