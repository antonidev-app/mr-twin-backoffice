<!--
	Drop / click / paste area for picking images. It only hands the files over;
	validating and uploading stay with the caller. The same file lives in
	mr-twin-web and mr-twin-backoffice: change both together.
-->
<script lang="ts">
	let {
		onfiles,
		hint,
		large = false,
		busy = false,
		accept = 'image/*',
		multiple = true
	}: {
		onfiles: (files: File[]) => void;
		hint: string;
		/** The roomier empty state, with the illustration. */
		large?: boolean;
		busy?: boolean;
		accept?: string;
		multiple?: boolean;
	} = $props();

	let dragging = $state(false);
	let fileInput = $state<HTMLInputElement>();
	let dragDepth = 0;

	function onPick(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		onfiles(Array.from(input.files ?? []));
		input.value = '';
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragDepth = 0;
		dragging = false;
		onfiles(Array.from(e.dataTransfer?.files ?? []));
	}

	function onDragEnter(e: DragEvent) {
		if (!e.dataTransfer?.types.includes('Files')) return;
		e.preventDefault();
		dragDepth++;
		dragging = true;
	}

	function onDragLeave() {
		dragDepth = Math.max(0, dragDepth - 1);
		if (dragDepth === 0) dragging = false;
	}

	function onPaste(e: ClipboardEvent) {
		const target = e.target as HTMLElement | null;
		if (target?.closest('input, textarea, [contenteditable]')) return;
		const files = Array.from(e.clipboardData?.files ?? []).filter((f) =>
			f.type.startsWith('image/')
		);
		if (files.length === 0) return;
		e.preventDefault();
		onfiles(files);
	}
</script>

<svelte:window onpaste={onPaste} />

<input bind:this={fileInput} type="file" {accept} {multiple} class="hidden" onchange={onPick} />

<div
	role="button"
	tabindex="0"
	aria-label="Unggah gambar: klik, seret file ke sini, atau tempel dari clipboard"
	onclick={() => fileInput?.click()}
	onkeydown={(e) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			fileInput?.click();
		}
	}}
	ondragenter={onDragEnter}
	ondragover={(e) => e.preventDefault()}
	ondragleave={onDragLeave}
	ondrop={onDrop}
	class="relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border-2 border-dashed text-center transition focus-visible:ring-4 focus-visible:ring-accent-500/20 focus-visible:outline-none {large
		? 'px-6 py-14'
		: 'px-4 py-6'} {dragging
		? 'scale-[1.01] border-accent-500 bg-accent-50'
		: 'border-zinc-200 bg-zinc-50 hover:border-accent-300 hover:bg-accent-50/50'}"
>
	{#if large}
		<!-- Empty-state illustration: a stack of "photo" cards in the brand colours -->
		<div class="relative mb-2 h-24 w-32" aria-hidden="true">
			<div
				class="absolute top-3 left-0 h-16 w-20 -rotate-12 rounded-lg bg-accent-100 shadow-resting"
			></div>
			<div
				class="absolute top-3 right-0 h-16 w-20 rotate-12 rounded-lg bg-accent-200 shadow-resting"
			></div>
			<div
				class="absolute inset-x-6 top-0 flex h-20 items-center justify-center rounded-lg bg-white shadow-lifted transition {dragging
					? '-translate-y-1'
					: ''}"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					class="h-9 w-9 text-accent-600"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.41a2.25 2.25 0 0 1 3.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
					/>
				</svg>
			</div>
		</div>
	{:else}
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
			class="h-7 w-7 {dragging ? 'text-accent-600' : 'text-zinc-400'}"
			aria-hidden="true"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
			/>
		</svg>
	{/if}

	<p class="text-sm font-medium text-zinc-700">
		{#if dragging}
			Lepaskan untuk mengunggah
		{:else if busy}
			Mengunggah gambar…
		{:else}
			Seret gambar ke sini atau <span class="text-accent-700 underline underline-offset-2"
				>pilih file</span
			>
		{/if}
	</p>
	<p class="text-xs text-zinc-500">{hint}</p>
</div>
