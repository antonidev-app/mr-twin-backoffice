<script lang="ts">
	import { ApiError } from '$lib/api/client';
	import { deleteImage, importImage, suggestImages, uploadImage } from '$lib/api/products';
	import type { AdminProduct, ImageSuggestion } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let {
		productId,
		productName,
		images,
		token,
		onchange
	}: {
		productId: number | string;
		productName: string;
		images: string[];
		token: string;
		onchange: (product: AdminProduct) => void;
	} = $props();

	// Mirrors the backend rule in Admin\ProductController::uploadImage
	// (`image`, max 4096 KB) so an oversize file is rejected before it's sent.
	const MAX_BYTES = 4096 * 1024;

	type Pending = { id: number; name: string; preview: string; error: string | null };

	let pending = $state<Pending[]>([]);
	let dragging = $state(false);
	let deleting = $state<string | null>(null);
	let fileInput = $state<HTMLInputElement>();
	let dragDepth = 0;
	let nextId = 0;
	let queue: Promise<void> = Promise.resolve();

	let isUploading = $derived(pending.some((p) => !p.error));

	function validate(file: File): string | null {
		if (!file.type.startsWith('image/')) return 'Bukan file gambar.';
		if (file.size > MAX_BYTES) return 'Ukuran melebihi 4 MB.';
		return null;
	}

	function enqueue(files: File[]) {
		for (const file of files) {
			pending.push({
				id: nextId++,
				name: file.name,
				preview: URL.createObjectURL(file),
				error: validate(file)
			});
			// Read back through the $state proxy so later `item.error = …` is reactive.
			const item = pending[pending.length - 1];

			if (item.error) {
				toast.show(`${file.name}: ${item.error}`, 'error');
				continue;
			}

			// Uploads run one at a time: the backend appends to the product's
			// `images` array with a read-modify-write, so parallel requests for
			// the same product could overwrite each other.
			queue = queue.then(() => send(item, file));
		}
	}

	async function send(item: Pending, file: File) {
		try {
			const result = await uploadImage(productId, file, token);
			onchange(result.data);
			dismiss(item.id);
		} catch (err) {
			item.error = err instanceof ApiError ? err.message : 'Gagal mengunggah.';
			toast.show(`${file.name}: ${item.error}`, 'error');
		}
	}

	function dismiss(id: number) {
		const item = pending.find((p) => p.id === id);
		if (item) URL.revokeObjectURL(item.preview);
		pending = pending.filter((p) => p.id !== id);
	}

	function onPick(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		enqueue(Array.from(input.files ?? []));
		input.value = '';
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragDepth = 0;
		dragging = false;
		enqueue(Array.from(e.dataTransfer?.files ?? []));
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
		enqueue(files);
	}

	async function remove(url: string) {
		deleting = url;
		try {
			const result = await deleteImage(productId, url, token);
			onchange(result.data);
			toast.show('Gambar dihapus.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menghapus gambar.', 'error');
		} finally {
			deleting = null;
		}
	}

	// ---- Lightbox ---------------------------------------------------------

	let viewerIndex = $state<number | null>(null);
	let dialog = $state<HTMLDialogElement>();
	let viewerUrl = $derived(viewerIndex !== null ? (images[viewerIndex] ?? null) : null);

	function openViewer(index: number) {
		viewerIndex = index;
		dialog?.showModal();
	}

	function stepViewer(delta: number) {
		if (viewerIndex === null || images.length < 2) return;
		viewerIndex = (viewerIndex + delta + images.length) % images.length;
	}

	function onViewerKey(e: KeyboardEvent) {
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			stepViewer(-1);
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			stepViewer(1);
		}
	}

	// ---- AI suggestions + import-by-URL -----------------------------------

	let suggesting = $state(false);
	let suggestions = $state<ImageSuggestion[] | null>(null);
	let added = $state<string[]>([]);
	let importing = $state<string[]>([]);
	let broken = $state<string[]>([]);
	let pasteUrl = $state('');
	let failedImages = $state<string[]>([]);

	let visibleSuggestions = $derived(
		(suggestions ?? []).filter((s) => !broken.includes(s.image_url))
	);

	async function generate() {
		suggesting = true;
		suggestions = null;
		added = [];
		broken = [];
		try {
			const result = await suggestImages(productId, token);
			suggestions = result.data;
			if (result.data.length === 0) {
				toast.show('AI tidak menemukan gambar yang cocok dari sumber tepercaya.', 'error');
			}
		} catch (err) {
			toast.show(
				err instanceof ApiError ? err.message : 'Gagal mencari gambar dengan AI.',
				'error'
			);
		} finally {
			suggesting = false;
		}
	}

	function useSuggestion(s: ImageSuggestion) {
		if (importing.includes(s.image_url) || added.includes(s.image_url)) return;
		importing.push(s.image_url);
		// Shares the upload queue: imports also append to `images` server-side.
		queue = queue.then(async () => {
			if (await runImport(s.image_url, s.page_url)) added.push(s.image_url);
			importing = importing.filter((u) => u !== s.image_url);
		});
	}

	function importPasted(e: SubmitEvent) {
		e.preventDefault();
		const url = pasteUrl.trim();
		if (!url || importing.includes(url)) return;
		importing.push(url);
		queue = queue.then(async () => {
			if (await runImport(url)) pasteUrl = '';
			importing = importing.filter((u) => u !== url);
		});
	}

	async function runImport(url: string, sourceUrl?: string): Promise<boolean> {
		try {
			const result = await importImage(productId, { url, source_url: sourceUrl }, token);
			onchange(result.data);
			toast.show('Gambar ditambahkan.');
			return true;
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal mengambil gambar.', 'error');
			return false;
		}
	}

	function formatBytes(bytes: number): string {
		return bytes >= 1024 * 1024
			? `${(bytes / 1024 / 1024).toFixed(1)} MB`
			: `${Math.round(bytes / 1024)} KB`;
	}
</script>

<svelte:window onpaste={onPaste} />

<section class="relative rounded-3xl bg-white p-6 shadow-resting" aria-labelledby="images-heading">
	<div class="mb-4 flex items-start justify-between gap-3">
		<div>
			<h2 id="images-heading" class="text-sm font-semibold text-zinc-700">Gambar Produk</h2>
			<p class="mt-0.5 text-xs text-zinc-500">
				Gambar pertama dipakai sebagai gambar utama di storefront.
			</p>
		</div>
		<div class="flex shrink-0 items-center gap-2">
			{#if images.length > 0}
				<span class="rounded-full bg-accent-50 px-2.5 py-1 text-xs font-medium text-accent-700">
					{images.length} gambar
				</span>
			{/if}
			<Button variant="outline" onclick={generate} disabled={suggesting} class="px-3.5! py-1.5!">
				<svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
					<path
						d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"
					/>
				</svg>
				{suggesting ? 'Mencari gambar…' : 'Generate Gambar dengan AI'}
			</Button>
		</div>
	</div>

	<input
		bind:this={fileInput}
		type="file"
		accept="image/*"
		multiple
		class="sr-only"
		tabindex="-1"
		onchange={onPick}
	/>

	{#if images.length > 0 || pending.length > 0}
		<ul class="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
			{#each images as url, i (url)}
				<li class="group relative">
					<button
						type="button"
						onclick={() => openViewer(i)}
						aria-label="Perbesar gambar {i + 1} dari {images.length}"
						class="relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl bg-zinc-100 ring-2 ring-transparent transition hover:ring-accent-300 focus-visible:ring-accent-500 focus-visible:outline-none active:scale-[0.98]"
					>
						{#if failedImages.includes(url)}
							<span
								class="flex h-full w-full items-center justify-center text-zinc-300"
								aria-hidden="true"
							>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									class="h-1/3 w-1/3"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.41a2.25 2.25 0 0 1 3.182 0l2.909 2.91M3.75 19.5h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z"
									/>
								</svg>
							</span>
						{:else}
							<img
								src={url}
								alt=""
								onerror={() => failedImages.push(url)}
								class="h-full w-full object-contain p-2 mix-blend-multiply transition duration-200 group-hover:scale-[1.04]"
								loading="lazy"
							/>
						{/if}
						{#if i === 0}
							<span
								class="absolute bottom-1.5 left-1.5 rounded-full bg-accent-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow-resting"
							>
								Utama
							</span>
						{/if}
					</button>
					<button
						type="button"
						onclick={() => remove(url)}
						disabled={deleting === url}
						aria-label="Hapus gambar {i + 1}"
						class="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-zinc-500 shadow-resting backdrop-blur-sm transition hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 active:scale-[0.96] disabled:opacity-50 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
					>
						{#if deleting === url}
							<span
								class="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600"
							></span>
						{:else}
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.5"
								class="h-4 w-4"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
								/>
							</svg>
						{/if}
					</button>
				</li>
			{/each}

			{#each pending as item (item.id)}
				<li>
					<div
						class="relative aspect-square w-full overflow-hidden rounded-2xl bg-zinc-100"
						role="status"
					>
						<img
							src={item.preview}
							alt=""
							class="h-full w-full object-cover {item.error ? 'opacity-30' : 'opacity-60'}"
						/>
						{#if item.error}
							<button
								type="button"
								onclick={() => dismiss(item.id)}
								class="absolute inset-0 flex flex-col items-center justify-center gap-0.5 p-1 text-center text-[10px] leading-tight font-medium text-red-600"
								title={item.error}
							>
								<span>Gagal</span>
								<span class="text-zinc-500 underline">Tutup</span>
							</button>
						{:else}
							<span
								class="absolute inset-0 flex items-center justify-center"
								aria-label="Mengunggah {item.name}"
							>
								<span
									class="h-6 w-6 animate-spin rounded-full border-2 border-accent-200 border-t-accent-600"
								></span>
							</span>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}

	<!-- Dropzone -->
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
		class="relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl border-2 border-dashed text-center transition focus-visible:ring-4 focus-visible:ring-accent-500/20 focus-visible:outline-none {images.length ===
			0 && pending.length === 0
			? 'px-6 py-14'
			: 'px-4 py-6'} {dragging
			? 'scale-[1.01] border-accent-500 bg-accent-50'
			: 'border-zinc-200 bg-zinc-50 hover:border-accent-300 hover:bg-accent-50/50'}"
	>
		{#if images.length === 0 && pending.length === 0}
			<!-- Empty-state illustration: a stack of "photo" cards in the brand colours -->
			<div class="relative mb-2 h-24 w-32" aria-hidden="true">
				<div
					class="absolute top-3 left-0 h-16 w-20 -rotate-12 rounded-2xl bg-accent-100 shadow-resting"
				></div>
				<div
					class="absolute top-3 right-0 h-16 w-20 rotate-12 rounded-2xl bg-accent-200 shadow-resting"
				></div>
				<div
					class="absolute inset-x-6 top-0 flex h-20 items-center justify-center rounded-2xl bg-white shadow-lifted transition {dragging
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
			{:else if isUploading}
				Mengunggah gambar…
			{:else}
				Seret gambar ke sini atau <span class="text-accent-700 underline underline-offset-2"
					>pilih file</span
				>
			{/if}
		</p>
		<p class="text-xs text-zinc-500">
			JPG, PNG, WebP · maks. 4 MB per file · bisa banyak sekaligus atau tempel (Ctrl+V)
		</p>
	</div>

	<!-- Paste an image URL: downloaded and stored by the server (same guards as AI suggestions) -->
	<form onsubmit={importPasted} class="mt-3 flex items-center gap-2">
		<label for="paste-image-url" class="sr-only">URL gambar</label>
		<input
			id="paste-image-url"
			type="url"
			placeholder="atau tempel URL gambar (https://…)"
			bind:value={pasteUrl}
			class="field"
		/>
		<Button
			type="submit"
			variant="outline"
			disabled={!pasteUrl.trim() || importing.includes(pasteUrl.trim())}
			class="shrink-0"
		>
			{importing.includes(pasteUrl.trim()) ? 'Mengambil…' : 'Ambil'}
		</Button>
	</form>

	<!-- AI suggestions -->
	{#if suggesting || suggestions !== null}
		<div
			class="mt-5 rounded-3xl bg-accent-50/60 p-4 motion-safe:animate-[fade-in_0.25s_ease-out]"
			aria-live="polite"
		>
			<div class="mb-3 flex items-start justify-between gap-3">
				<div>
					<h3 class="text-sm font-semibold text-zinc-800">Saran gambar dari AI</h3>
					<p class="mt-0.5 text-xs text-zinc-500">
						{#if suggesting}
							AI sedang mencari di situs resmi brand dan sumber tepercaya. Ini bisa memakan waktu
							hingga satu menit.
						{:else}
							Gambar yang dipilih akan diunduh dan disimpan di server kita, bukan sekadar ditautkan.
							Periksa dulu apakah modelnya sama persis.
						{/if}
					</p>
				</div>
				{#if !suggesting}
					<button
						type="button"
						onclick={() => (suggestions = null)}
						aria-label="Tutup saran"
						class="shrink-0 rounded-full p-1.5 text-zinc-400 transition hover:bg-white hover:text-zinc-600"
					>
						<svg viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
							<path
								d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
							/>
						</svg>
					</button>
				{/if}
			</div>

			{#if suggesting}
				<ul class="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-hidden="true">
					{#each { length: 3 }, i (i)}
						<li class="animate-pulse overflow-hidden rounded-2xl bg-white">
							<div class="aspect-square bg-zinc-100"></div>
							<div class="space-y-2 p-3">
								<div class="h-3 w-2/3 rounded-full bg-zinc-100"></div>
								<div class="h-8 rounded-full bg-zinc-100"></div>
							</div>
						</li>
					{/each}
				</ul>
			{:else if visibleSuggestions.length === 0}
				<p class="rounded-2xl bg-white px-4 py-6 text-center text-sm text-zinc-500">
					Tidak ada gambar yang cocok dan lolos verifikasi. Coba lagi, atau unggah / tempel URL
					secara manual.
				</p>
			{:else}
				<ul class="grid grid-cols-2 gap-3 sm:grid-cols-3">
					{#each visibleSuggestions as s (s.image_url)}
						<li class="flex flex-col overflow-hidden rounded-2xl bg-white shadow-resting">
							<div class="aspect-square bg-zinc-100">
								<!-- Previewed straight from the source; only stored if the admin clicks "Pakai". -->
								<img
									src={s.image_url}
									alt={s.title || 'Saran gambar'}
									referrerpolicy="no-referrer"
									loading="lazy"
									onerror={() => broken.push(s.image_url)}
									class="h-full w-full object-contain p-3 mix-blend-multiply"
								/>
							</div>
							<div class="flex flex-1 flex-col gap-2 p-3">
								<div class="min-w-0">
									<!-- eslint-disable svelte/no-navigation-without-resolve -- external source page, not a SvelteKit route -->
									<a
										href={s.page_url}
										target="_blank"
										rel="noopener noreferrer"
										title={s.title || s.page_url}
										class="block truncate text-xs font-medium text-accent-700 hover:underline"
									>
										{s.host}
									</a>
									<!-- eslint-enable svelte/no-navigation-without-resolve -->
									<p class="font-mono text-[11px] text-zinc-400">
										{s.width}×{s.height} · {formatBytes(s.bytes)}
									</p>
								</div>
								{#if added.includes(s.image_url)}
									<span
										class="mt-auto inline-flex items-center justify-center gap-1 rounded-full bg-accent-100 px-3 py-1.5 text-xs font-semibold text-accent-700"
									>
										✓ Ditambahkan
									</span>
								{:else}
									<Button
										onclick={() => useSuggestion(s)}
										disabled={importing.includes(s.image_url)}
										class="mt-auto px-3! py-1.5! text-xs!"
									>
										{importing.includes(s.image_url) ? 'Mengunduh…' : 'Pakai gambar'}
									</Button>
								{/if}
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
	<!-- Lightbox: opens when a thumbnail is clicked -->
	<!-- Backdrop click is a convenience; Esc and the close button are the accessible paths. -->
	<dialog
		bind:this={dialog}
		onclose={() => (viewerIndex = null)}
		onclick={(e) => {
			if (e.target === dialog) dialog?.close();
		}}
		onkeydown={onViewerKey}
		aria-label="Pratinjau gambar produk"
		class="shadow-float m-auto w-[min(94vw,60rem)] max-w-none overflow-hidden rounded-3xl bg-white p-0 text-zinc-900 backdrop:bg-zinc-900/60 backdrop:backdrop-blur-sm"
	>
		{#if viewerUrl && viewerIndex !== null}
			<div class="flex items-center justify-between gap-3 px-5 py-3">
				<div class="flex min-w-0 items-center gap-2">
					{#if viewerIndex === 0}
						<span
							class="shrink-0 rounded-full bg-accent-600 px-3 py-1 text-xs font-semibold text-white"
						>
							Gambar utama
						</span>
					{/if}
					<span
						class="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 font-mono text-xs text-zinc-600"
					>
						{viewerIndex + 1} / {images.length}
					</span>
					<span class="truncate text-sm text-zinc-500">{productName}</span>
				</div>
				<button
					type="button"
					onclick={() => dialog?.close()}
					aria-label="Tutup pratinjau"
					class="shrink-0 rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800"
				>
					<svg viewBox="0 0 20 20" fill="currentColor" class="h-5 w-5">
						<path
							d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
						/>
					</svg>
				</button>
			</div>

			<div class="relative bg-zinc-100">
				<div class="flex h-[68vh] items-center justify-center p-6">
					{#key viewerUrl}
						{#if failedImages.includes(viewerUrl)}
							<div class="flex flex-col items-center gap-2 text-center text-sm text-zinc-500">
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									class="h-12 w-12 text-zinc-300"
									aria-hidden="true"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.41a2.25 2.25 0 0 1 3.182 0l2.909 2.91M3.75 19.5h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z"
									/>
								</svg>
								<p class="font-medium text-zinc-600">Gambar tidak dapat dimuat</p>
								<p class="max-w-xs text-xs">
									File mungkin tidak bisa diakses dari server. Coba hapus lalu tambahkan ulang.
								</p>
							</div>
						{:else}
							<img
								src={viewerUrl}
								alt="Gambar {viewerIndex + 1} dari {images.length}: {productName}"
								onerror={() => failedImages.push(viewerUrl)}
								class="max-h-full max-w-full object-contain mix-blend-multiply motion-safe:animate-[fade-in_0.2s_ease-out]"
							/>
						{/if}
					{/key}
				</div>

				{#if images.length > 1}
					<button
						type="button"
						onclick={() => stepViewer(-1)}
						aria-label="Gambar sebelumnya"
						class="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-resting transition hover:bg-white active:scale-[0.96]"
					>
						<svg viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
							<path
								fill-rule="evenodd"
								d="M12.79 5.23a.75.75 0 0 1 0 1.06L9.06 10l3.73 3.71a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
								clip-rule="evenodd"
							/>
						</svg>
					</button>
					<button
						type="button"
						onclick={() => stepViewer(1)}
						aria-label="Gambar berikutnya"
						class="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-resting transition hover:bg-white active:scale-[0.96]"
					>
						<svg viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
							<path
								fill-rule="evenodd"
								d="M7.21 14.77a.75.75 0 0 1 0-1.06L10.94 10 7.21 6.29a.75.75 0 1 1 1.06-1.06l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0Z"
								clip-rule="evenodd"
							/>
						</svg>
					</button>
				{/if}
			</div>
		{/if}
	</dialog>
</section>
