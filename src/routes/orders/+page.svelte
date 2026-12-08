<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Badge from '$lib/components/Badge.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { formatDate, formatPrice, orderStatusClass, orderStatusLabel } from '$lib/format';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let status = $derived(data.filters.status ?? '');

	let branchId = $derived(data.filters.branch_id ?? '');

	function filterParams() {
		const params = new SvelteURLSearchParams();
		if (status) params.set('status', status);
		if (branchId) params.set('branch_id', branchId);
		return params;
	}

	function applyFilters() {
		goto(resolve(`/orders?${filterParams().toString()}`));
	}

	function goToPage(pageNumber: number) {
		const params = filterParams();
		params.set('page', String(pageNumber));
		goto(resolve(`/orders?${params.toString()}`));
	}
</script>

<svelte:head>
	<title>Pesanan — Mr. Twin Admin</title>
</svelte:head>

<div class="px-8 py-8">
	<h1 class="mb-1 text-2xl font-semibold tracking-tight text-zinc-900">Pesanan</h1>
	<p class="mb-6 text-sm text-zinc-500">{data.orders.meta.total} pesanan</p>

	<div class="mb-6 flex items-end gap-3 rounded-lg bg-white p-4 shadow-resting">
		<div>
			<label for="status" class="mb-1 block text-xs font-medium text-zinc-500">Status</label>
			<select id="status" bind:value={status} onchange={applyFilters} class="field w-auto">
				<option value="">Semua</option>
				<option value="pending">Pending</option>
				<option value="processing">Processing</option>
				<option value="shipped">Shipped</option>
				<option value="completed">Completed</option>
				<option value="cancelled">Cancelled</option>
			</select>
		</div>
		{#if data.branches.length}
			<div>
				<label for="branch" class="mb-1 block text-xs font-medium text-zinc-500">Cabang</label>
				<select id="branch" bind:value={branchId} onchange={applyFilters} class="field w-auto">
					<option value="">Semua</option>
					{#each data.branches as branch (branch.id)}
						<option value={String(branch.id)}>{branch.name}</option>
					{/each}
				</select>
			</div>
		{/if}
	</div>

	{#if data.orders.data.length === 0}
		<p class="text-sm text-zinc-500">Belum ada pesanan.</p>
	{:else}
		<div class="overflow-x-auto rounded-lg bg-white shadow-resting">
			<table class="w-full text-left text-sm">
				<thead>
					<tr class="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500">
						<th class="px-4 py-2.5 font-medium">No. Order</th>
						<th class="px-4 py-2.5 font-medium">Customer</th>
						<th class="px-4 py-2.5 font-medium">Cabang</th>
						<th class="px-4 py-2.5 font-medium">Total</th>
						<th class="px-4 py-2.5 font-medium">Status</th>
						<th class="px-4 py-2.5 font-medium">Tanggal</th>
					</tr>
				</thead>
				<tbody>
					{#each data.orders.data as order (order.id)}
						<tr
							class="cursor-pointer border-b border-zinc-100 transition last:border-0 hover:bg-zinc-50"
						>
							<td class="px-4 py-3">
								<a
									href={resolve('/orders/[id]', { id: String(order.id) })}
									class="font-mono font-medium text-accent-700 hover:underline"
								>
									{order.order_number}
								</a>
							</td>
							<td class="px-4 py-3 text-zinc-700">
								{order.customer.name}
								<span class="block text-xs text-zinc-500">{order.customer.email}</span>
							</td>
							<td class="px-4 py-3 text-zinc-700">
								{order.branch_name ?? '—'}
								{#if order.fulfillment_method === 'pickup'}
									<span class="block text-xs font-medium text-accent-700">Ambil di toko</span>
								{/if}
							</td>
							<td class="px-4 py-3 font-mono text-zinc-700 tabular-nums"
								>{formatPrice(order.total_amount)}</td
							>
							<td class="px-4 py-3">
								<Badge class={orderStatusClass(order.status)}>{orderStatusLabel(order)}</Badge>
							</td>
							<td class="px-4 py-3 text-zinc-500">{formatDate(order.created_at)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<Pagination meta={data.orders.meta} onNavigate={goToPage} />
	{/if}
</div>
