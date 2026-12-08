<script lang="ts">
	import { resolve } from '$app/paths';
	import { ApiError } from '$lib/api/client';
	import { setAccurateRecorded, updateStatus } from '$lib/api/orders';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import {
		formatDate,
		formatPrice,
		orderStatusClass,
		orderStatusLabel,
		paymentStatusClass
	} from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const STATUS_LABELS: Record<string, string> = {
		pending: 'Pending',
		processing: 'Processing',
		shipped: 'Shipped',
		completed: 'Completed',
		cancelled: 'Cancelled'
	};
	// Writable $derived: tracks data.order reactively (e.g. navigating
	// between /orders/[id] pages, which SvelteKit reuses this component
	// instance for), but can also be reassigned directly after a status
	// update to reflect the result without a full reload.
	let order = $derived(data.order);
	// Reset whenever the order changes.
	let newStatus = $derived(order.allowed_statuses[0] ?? '');
	let note = $derived((order.id, ''));
	let courier = $derived(order.courier ?? '');
	let trackingNumber = $derived(order.tracking_number ?? '');
	let updating = $state(false);
	let pickupCode = $derived((order.id, ''));
	let pickup = $derived(order.fulfillment_method === 'pickup');
	let labels = $derived<Record<string, string>>(
		pickup ? { ...STATUS_LABELS, shipped: 'Siap Diambil' } : STATUS_LABELS
	);
	let handingOver = $derived(pickup && order.status === 'shipped' && newStatus === 'completed');

	const ACTOR_LABELS = { admin: 'Admin', customer: 'Customer', system: 'Sistem' };

	let needsNote = $derived(newStatus === 'cancelled' && !note.trim());
	let needsCourier = $derived(!pickup && newStatus === 'shipped' && !courier.trim());
	let needsCode = $derived(handingOver && pickupCode.trim().length !== 6);
	let canPrint = $derived(
		!pickup && order.payment_status === 'paid' && order.status !== 'cancelled'
	);
	let canRecord = $derived(order.payment_status === 'paid' && order.status !== 'cancelled');

	function saveStatus() {
		return save(newStatus, {
			note: note.trim(),
			courier: courier.trim(),
			tracking_number: trackingNumber.trim(),
			pickup_code: handingOver ? pickupCode.trim() : undefined
		});
	}

	async function save(status: string, details: Parameters<typeof updateStatus>[2]) {
		updating = true;
		try {
			const result = await updateStatus(order.id, status, details, auth.token!);
			order = result.data;
			toast.show('Pesanan diperbarui.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal memperbarui status.', 'error');
		} finally {
			updating = false;
		}
	}

	async function toggleRecorded() {
		updating = true;
		try {
			const result = await setAccurateRecorded(order.id, !order.accurate_recorded_at, auth.token!);
			order = result.data;
			toast.show('Tanda input Accurate diperbarui.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal memperbarui tanda.', 'error');
		} finally {
			updating = false;
		}
	}
</script>

<svelte:head>
	<title>{order.order_number} — Mr. Twin Admin</title>
</svelte:head>

<div class="px-8 py-8">
	<div class="mx-auto">
		<a
			href={resolve('/orders')}
			class="mb-4 inline-block text-sm text-zinc-500 transition hover:text-accent-700"
		>
			&larr; Kembali ke Pesanan
		</a>

		<div class="rounded-lg bg-white p-6 shadow-resting">
			<div class="mb-4 flex items-start justify-between">
				<div>
					<h1 class="font-mono text-lg font-bold text-zinc-900">{order.order_number}</h1>
					<p class="text-xs text-zinc-500">{formatDate(order.created_at)}</p>
				</div>
				<div class="flex flex-col items-end gap-1.5">
					<Badge class={orderStatusClass(order.status)}>{orderStatusLabel(order)}</Badge>
					<Badge class={paymentStatusClass(order.payment_status)}>{order.payment_status}</Badge>
				</div>
			</div>

			<div class="mb-4 border-t border-zinc-100 pt-4">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">Pembayaran</h2>
				<p class="text-sm text-zinc-600">
					Metode: {order.payment_method ?? '—'}
				</p>
				<p class="text-sm text-zinc-600">
					Dibayar: {order.paid_at ? formatDate(order.paid_at) : '—'}
				</p>
			</div>

			<div class="mb-4 border-t border-zinc-100 pt-4">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">Customer</h2>
				<p class="text-sm text-zinc-700">{order.customer.name}</p>
				<p class="text-sm text-zinc-500">{order.customer.email}</p>
				{#if order.company_name}
					<p class="text-sm text-zinc-700">
						{order.company_name}{order.tax_id ? ` · NPWP ${order.tax_id}` : ''}
					</p>
				{/if}
				{#if order.customer.phone}
					<p class="text-sm text-zinc-500">{order.customer.phone}</p>
				{/if}
			</div>

			<div class="mb-4 border-t border-zinc-100 pt-4">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">Item</h2>
				{#each order.items as item (item.sku)}
					<div class="flex justify-between py-1 text-sm text-zinc-600">
						<span>{item.item_name} × {item.quantity}</span>
						<span class="font-mono tabular-nums">{formatPrice(item.subtotal)}</span>
					</div>
				{/each}
				{#if order.shipping_zone_name}
					<div class="flex justify-between py-1 text-sm text-zinc-600">
						<span>Ongkos kirim ({order.shipping_zone_name})</span>
						<span class="font-mono tabular-nums">{formatPrice(order.shipping_cost)}</span>
					</div>
				{/if}
				<div
					class="mt-2 flex justify-between border-t border-zinc-100 pt-2 text-sm font-semibold text-zinc-900"
				>
					<span>Total</span>
					<span class="font-mono tabular-nums">{formatPrice(order.total_amount)}</span>
				</div>
			</div>

			<div class="mb-4 border-t border-zinc-100 pt-4">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">
					{pickup ? 'Ambil di Toko' : 'Pengiriman'}
				</h2>
				<p class="text-sm text-zinc-600">{order.shipping_name}</p>
				<p class="text-sm text-zinc-600">{order.shipping_phone}</p>
				<p class="text-sm text-zinc-600">{order.shipping_address}</p>
				{#if order.branch_name}
					<p class="mt-2 text-sm font-medium text-zinc-700">Cabang: {order.branch_name}</p>
				{/if}
				{#if order.shipped_at}
					<p class="mt-2 text-sm text-zinc-600">
						{pickup ? 'Siap diambil' : 'Dikirim'}: {formatDate(order.shipped_at)}
					</p>
				{/if}
				{#if order.status === 'shipped' && !pickup}
					<div class="mt-2 flex flex-wrap items-center gap-3">
						<input aria-label="Kurir" bind:value={courier} placeholder="Kurir" class="field w-40" />
						<input
							aria-label="Nomor resi"
							bind:value={trackingNumber}
							placeholder="Nomor resi (opsional)"
							class="field w-56"
						/>
						<Button
							onclick={() =>
								save('shipped', {
									courier: courier.trim(),
									tracking_number: trackingNumber.trim()
								})}
							disabled={updating || !courier.trim()}
							variant="outline"
						>
							Simpan Resi
						</Button>
					</div>
				{:else if order.courier}
					<p class="text-sm text-zinc-600">{order.courier} {order.tracking_number ?? ''}</p>
				{/if}
				{#if canPrint}
					<a
						href={resolve('/orders/[id]/print', { id: String(order.id) })}
						class="mt-2 inline-block text-sm font-medium text-accent-700 hover:underline"
					>
						Cetak surat jalan &amp; label
					</a>
				{/if}
			</div>

			{#if canRecord}
				<div class="mb-4 border-t border-zinc-100 pt-4">
					<h2 class="mb-2 text-sm font-semibold text-zinc-700">Input di Accurate</h2>
					<p class="mb-2 text-sm text-zinc-600">
						{order.accurate_recorded_at
							? `Sudah diinput (${formatDate(order.accurate_recorded_at)}). Stok toko online tidak lagi menahan barang ini.`
							: 'Belum diinput. Stok barang ini masih ditahan. Tandai hanya setelah Faktur Penjualan atau Pengiriman Pesanan diinput di Accurate; Pesanan Penjualan saja belum mengurangi stok gudang.'}
					</p>
					<Button onclick={toggleRecorded} disabled={updating} variant="outline">
						{order.accurate_recorded_at ? 'Batalkan Tanda' : 'Tandai Sudah Diinput'}
					</Button>
				</div>
			{/if}

			<div class="border-t border-zinc-100 pt-4">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">Ubah Status</h2>
				{#if order.status === 'cancelled' && order.payment_status === 'paid'}
					<p class="mb-2 text-sm text-red-600">
						Pesanan dibatalkan tetapi pembayarannya sudah diterima. Kembalikan dana atau aktifkan
						kembali.
					</p>
				{/if}
				{#if order.status === 'cancelled' && order.accurate_recorded_at}
					<p class="mb-2 text-sm text-red-600">
						Pesanan ini sudah diinput di Accurate. Batalkan juga transaksinya di sana.
					</p>
				{/if}
				{#if order.allowed_statuses.length === 0}
					<p class="text-sm text-zinc-500">Status pesanan ini sudah final.</p>
				{:else}
					<div class="flex flex-wrap items-center gap-3">
						<select bind:value={newStatus} class="field w-auto">
							{#each order.allowed_statuses as value (value)}
								<option {value}>{labels[value] ?? value}</option>
							{/each}
						</select>
						{#if handingOver}
							<input
								aria-label="Kode pengambilan"
								bind:value={pickupCode}
								inputmode="numeric"
								maxlength="6"
								placeholder="Kode dari pembeli"
								class="field w-44 font-mono"
							/>
						{/if}
						{#if newStatus === 'shipped' && !pickup}
							<datalist id="couriers">
								{#each ['Kurir toko', 'JNE', 'J&T', 'SiCepat', 'AnterAja'] as name (name)}
									<option value={name}></option>
								{/each}
							</datalist>
							<input
								list="couriers"
								aria-label="Kurir"
								bind:value={courier}
								placeholder="Kurir (wajib)"
								class="field w-40"
							/>
							<input
								aria-label="Nomor resi"
								bind:value={trackingNumber}
								placeholder="Nomor resi (opsional)"
								class="field w-56"
							/>
						{/if}
						<input
							bind:value={note}
							maxlength="500"
							placeholder={newStatus === 'cancelled'
								? 'Alasan pembatalan (wajib)'
								: 'Catatan (opsional)'}
							class="field min-w-0 flex-1"
						/>
						<Button
							onclick={saveStatus}
							disabled={updating || needsNote || needsCourier || needsCode}
						>
							{updating ? 'Menyimpan...' : 'Update Status'}
						</Button>
					</div>
				{/if}
			</div>

			{#if order.history?.length}
				<div class="mt-4 border-t border-zinc-100 pt-4">
					<h2 class="mb-2 text-sm font-semibold text-zinc-700">Riwayat</h2>
					{#each order.history as entry (entry.id)}
						<div class="py-1 text-sm text-zinc-600">
							<span class="font-medium text-zinc-800">
								{labels[entry.to_status] ?? entry.to_status}
							</span>
							· {ACTOR_LABELS[entry.actor_type]}{entry.actor_name ? ` (${entry.actor_name})` : ''}
							· {formatDate(entry.created_at)}
							{#if entry.note}
								<p class="text-xs text-zinc-500">{entry.note}</p>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
