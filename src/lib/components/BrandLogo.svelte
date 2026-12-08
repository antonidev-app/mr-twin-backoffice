<script lang="ts">
	let {
		name,
		logo,
		class: className = 'h-10 w-16'
	}: { name: string; logo: string | null; class?: string } = $props();
</script>

<span
	class="flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white {className}"
>
	{#if logo}
		<img src={logo} alt="" class="h-full w-full object-contain p-1" />
	{:else}
		<span class="text-sm font-semibold text-zinc-500" aria-hidden="true">
			{name.charAt(0).toUpperCase()}
		</span>
	{/if}
</span>
