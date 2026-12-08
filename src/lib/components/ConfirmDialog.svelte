<!-- Render it only while something is waiting to be confirmed. -->
<script lang="ts">
	import Button from '$lib/components/Button.svelte';

	let {
		title,
		message,
		confirmLabel = 'Hapus',
		busy = false,
		onconfirm,
		oncancel
	}: {
		title: string;
		message: string;
		confirmLabel?: string;
		busy?: boolean;
		onconfirm: () => void;
		oncancel: () => void;
	} = $props();

	function cancel() {
		if (!busy) oncancel();
	}
</script>

<dialog
	{@attach (dialog: HTMLDialogElement) => dialog.showModal()}
	aria-labelledby="confirm-title"
	oncancel={(e) => {
		e.preventDefault();
		cancel();
	}}
	onclose={oncancel}
	onclick={(e) => {
		if (e.target === e.currentTarget) cancel();
	}}
	class="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-lg bg-white p-0 shadow-lifted backdrop:bg-zinc-900/50"
>
	<div class="p-6">
		<div
			class="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-red-50 text-red-600"
			aria-hidden="true"
		>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" class="h-6 w-6">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					d="M12 9v3.75m0 3.75h.008M10.34 4.1 2.7 17.25A1.9 1.9 0 0 0 4.35 20h15.3a1.9 1.9 0 0 0 1.65-2.75L13.66 4.1a1.9 1.9 0 0 0-3.32 0Z"
				/>
			</svg>
		</div>
		<h2 id="confirm-title" class="mb-1 text-base font-semibold text-zinc-900">{title}</h2>
		<p class="text-sm wrap-break-word text-zinc-600">{message}</p>

		<div class="mt-6 flex justify-end gap-2">
			<Button variant="ghost" onclick={cancel} disabled={busy}>Batal</Button>
			<Button variant="danger" onclick={onconfirm} disabled={busy}>
				{busy ? 'Memproses...' : confirmLabel}
			</Button>
		</div>
	</div>
</dialog>
