<script lang="ts">
	import type { AdminOrder } from '$lib/api/types';
	import { formatDate } from '$lib/format';

	let { order, labels }: { order: AdminOrder; labels: Record<string, string> } = $props();

	const ACTOR_LABELS = { admin: 'Admin', customer: 'Customer', system: 'Sistem' };
	// Stages still ahead of each status; a finished or cancelled order has none.
	const AHEAD: Record<string, string[]> = {
		pending: ['processing', 'shipped', 'completed'],
		processing: ['shipped', 'completed'],
		shipped: ['completed']
	};

	let entries = $derived(order.history ?? []);
	let ahead = $derived(AHEAD[order.status] ?? []);
</script>

<ol aria-label="Tahapan pesanan">
	{#each entries as entry, i (entry.id)}
		{@const cancelled = entry.to_status === 'cancelled'}
		<li class="relative flex gap-3 pb-4 last:pb-0">
			{#if i < entries.length - 1 || ahead.length}
				<span
					class="absolute top-5 bottom-0 left-2.25 w-0.5 {i < entries.length - 1
						? 'bg-accent-600'
						: 'bg-zinc-200'}"
					aria-hidden="true"
				></span>
			{/if}
			<span
				class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white {cancelled
					? 'bg-red-500'
					: 'bg-accent-600'}"
				aria-hidden="true"
			>
				{cancelled ? '✕' : '✓'}
			</span>
			<div class="min-w-0 text-sm text-zinc-600">
				<p>
					<span class="font-medium {cancelled ? 'text-red-600' : 'text-zinc-800'}">
						{labels[entry.to_status] ?? entry.to_status}
					</span>
					· {ACTOR_LABELS[entry.actor_type]}{entry.actor_name ? ` (${entry.actor_name})` : ''}
					· {formatDate(entry.created_at)}
				</p>
				{#if entry.note}
					<p class="text-xs text-zinc-500">{entry.note}</p>
				{/if}
			</div>
		</li>
	{/each}

	{#each ahead as status, i (status)}
		<li class="relative flex gap-3 pb-4 last:pb-0">
			{#if i < ahead.length - 1}
				<span class="absolute top-5 bottom-0 left-2.25 w-0.5 bg-zinc-200" aria-hidden="true"></span>
			{/if}
			<span
				class="h-5 w-5 shrink-0 rounded-full border-2 border-zinc-300 bg-white"
				aria-hidden="true"
			></span>
			<p class="text-sm text-zinc-400">
				{labels[status] ?? status}<span class="sr-only"> (belum)</span>
			</p>
		</li>
	{/each}
</ol>
