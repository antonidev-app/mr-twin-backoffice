<script lang="ts">
	import { resolve } from '$app/paths';
	import { ApiError } from '$lib/api/client';
	import {
		RETURN_REASON_LABELS,
		RETURN_STATUS_LABELS,
		setRefunded,
		update,
		type OrderReturn
	} from '$lib/api/returns';
	import Button from '$lib/components/Button.svelte';
	import { formatDate, formatPrice } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { initial }: { initial: OrderReturn } = $props();

	let entry = $derived(initial);
	let note = $state('');
	let sellable = $state<Record<number, boolean>>({});
	let busy = $state(false);

	async function run(action: () => Promise<{ data: OrderReturn }>) {
		busy = true;
		try {
			entry = (await action()).data;
			toast.show('Retur diperbarui.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal memperbarui retur.', 'error');
		} finally {
			busy = false;
		}
	}

	function decide(status: 'approved' | 'rejected') {
		return run(() =>
			update(entry.id, { status, admin_note: note.trim() || undefined }, auth.token!)
		);
	}

	function receive() {
		const items = entry.items.map((line) => ({ id: line.id, restockable: !!sellable[line.id] }));
		return run(() => update(entry.id, { status: 'received', items }, auth.token!));
	}
</script>

<div class="rounded-lg bg-white p-5 text-sm text-zinc-600 shadow-resting">
	<div class="mb-2 flex flex-wrap items-start justify-between gap-2">
		<div>
			<p class="font-mono font-semibold text-zinc-900">{entry.return_number}</p>
			<p class="text-xs text-zinc-500">
				{formatDate(entry.created_at)} · {entry.order.customer_name} ·
				<a
					href={resolve('/orders/[id]', { id: String(entry.order.id) })}
					class="text-accent-700 hover:underline"
				>
					{entry.order.order_number}
				</a>
			</p>
		</div>
		<span class="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
			{RETURN_STATUS_LABELS[entry.status]}
		</span>
	</div>

	<p class="font-medium text-zinc-800">{RETURN_REASON_LABELS[entry.reason] ?? entry.reason}</p>
	{#if entry.description}
		<p class="whitespace-pre-line">{entry.description}</p>
	{/if}

	<div class="my-3 flex flex-wrap gap-2">
		{#each entry.photos as photo, i (photo)}
			<!-- Signed API file link, not an app route. -->
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={photo} target="_blank" rel="noopener noreferrer external">
				<img src={photo} alt="Foto retur {i + 1}" class="h-24 w-24 rounded-lg object-cover" />
			</a>
		{/each}
	</div>

	{#each entry.items as line (line.id)}
		<div class="flex items-center justify-between gap-3 py-1">
			<span>{line.item_name} × {line.quantity}</span>
			{#if entry.status === 'approved'}
				<label class="flex items-center gap-2">
					<input type="checkbox" bind:checked={sellable[line.id]} />
					Layak dijual lagi
				</label>
			{:else if line.restockable !== null}
				<span class="text-xs">{line.restockable ? 'Layak dijual' : 'Tidak layak'}</span>
			{/if}
		</div>
	{/each}

	<p class="mt-2">
		Pengembalian dana: <span class="font-mono">{formatPrice(entry.refund_amount)}</span>
		(harga barang, tanpa ongkos kirim)
	</p>
	{#if entry.admin_note}
		<p>Catatan: {entry.admin_note}</p>
	{/if}

	<div class="mt-3 flex flex-wrap items-center gap-3">
		{#if entry.status === 'requested'}
			<input
				bind:value={note}
				maxlength="500"
				placeholder="Catatan (wajib bila ditolak)"
				class="field min-w-0 flex-1"
			/>
			<Button onclick={() => decide('approved')} disabled={busy}>Setujui</Button>
			<Button onclick={() => decide('rejected')} disabled={busy || !note.trim()} variant="outline">
				Tolak
			</Button>
		{:else if entry.status === 'approved'}
			<Button onclick={receive} disabled={busy}>Barang Sudah Diterima</Button>
		{:else if entry.status === 'received'}
			<Button
				onclick={() => run(() => setRefunded(entry.id, !entry.refunded_at, auth.token!))}
				disabled={busy}
				variant="outline"
			>
				{entry.refunded_at ? 'Batalkan Tanda Dana' : 'Tandai Dana Sudah Dikembalikan'}
			</Button>
			{#if entry.order.accurate_recorded_at}
				<p class="text-red-600">Catat juga retur penjualan ini di Accurate.</p>
			{/if}
		{/if}
	</div>
</div>
