<script lang="ts">
	import { suggest } from '$lib/api/categories';
	import { auth } from '$lib/stores/auth.svelte';

	let {
		id,
		name,
		placeholder,
		value = $bindable('')
	}: {
		id: string;
		name?: string;
		placeholder?: string;
		value: string;
	} = $props();

	let input = $state<HTMLInputElement>();

	let options = $state<string[]>([]);
	let open = $state(false);
	let active = $state(-1);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let requestId = 0;

	const listId = $derived(`${id}-listbox`);

	function onInput() {
		clearTimeout(timer);
		active = -1;

		const q = value.trim();
		if (!q) {
			options = [];
			open = false;
			return;
		}

		timer = setTimeout(async () => {
			const current = ++requestId;
			try {
				const result = await suggest(q, auth.token!);
				// Ignore responses that arrive after a newer keystroke.
				if (current !== requestId) return;
				options = result.data;
				open = options.length > 0;
			} catch {
				if (current === requestId) {
					options = [];
					open = false;
				}
			}
		}, 250);
	}

	function choose(option: string) {
		value = option;
		options = [];
		open = false;
		active = -1;

		// Picking from the list is a change too, for forms that listen for one.
		if (input) {
			input.value = option;
			input.dispatchEvent(new Event('change', { bubbles: true }));
		}
	}

	function onKeydown(e: KeyboardEvent) {
		if (!open) return;

		if (e.key === 'ArrowDown') {
			e.preventDefault();
			active = (active + 1) % options.length;
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			active = (active - 1 + options.length) % options.length;
		} else if (e.key === 'Enter' && active >= 0) {
			e.preventDefault();
			choose(options[active]);
		} else if (e.key === 'Escape') {
			open = false;
		}
	}
</script>

<div class="relative">
	<input
		bind:this={input}
		{id}
		{name}
		{placeholder}
		aria-label={placeholder}
		type="text"
		class="field"
		autocomplete="off"
		role="combobox"
		aria-expanded={open}
		aria-controls={listId}
		aria-autocomplete="list"
		aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
		bind:value
		oninput={onInput}
		onkeydown={onKeydown}
		onblur={() => (open = false)}
	/>

	{#if open}
		<ul
			id={listId}
			role="listbox"
			class="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg"
		>
			{#each options as option, i (option)}
				<!-- mousedown (not click) so it fires before the input's blur closes the list -->
				<li
					id="{id}-option-{i}"
					role="option"
					aria-selected={i === active}
					class="cursor-pointer px-3 py-1.5 text-sm text-zinc-700 {i === active
						? 'bg-accent-50 text-accent-700'
						: 'hover:bg-zinc-100'}"
					onmousedown={(e) => {
						e.preventDefault();
						choose(option);
					}}
				>
					{option}
				</li>
			{/each}
		</ul>
	{/if}
</div>
