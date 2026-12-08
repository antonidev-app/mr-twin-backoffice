<!-- Daily sales as columns: one series, so the card title names it and there is no legend. -->
<script lang="ts">
	import type { DailySales } from '$lib/api/dashboard';
	import { formatPrice } from '$lib/format';

	let { days }: { days: DailySales[] } = $props();

	let active = $state<number | null>(null);

	/** The next 1, 2 or 5 × 10ⁿ above the tallest column. */
	function niceCeiling(value: number) {
		if (value <= 0) return 1;
		const power = 10 ** Math.floor(Math.log10(value));
		return [1, 2, 5, 10].find((step) => step * power >= value)! * power;
	}

	let max = $derived(niceCeiling(Math.max(...days.map((day) => day.total))));
	let empty = $derived(days.every((day) => day.total === 0));
	let shown = $derived(active === null ? null : days[active]);

	const compact = new Intl.NumberFormat('id-ID', {
		notation: 'compact',
		maximumFractionDigits: 1
	});

	function dayLabel(date: string) {
		return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
			day: 'numeric',
			month: 'short'
		});
	}

	function onKeydown(e: KeyboardEvent) {
		const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
		if (!step) return;
		e.preventDefault();
		active = Math.min(days.length - 1, Math.max(0, (active ?? days.length) + step));
	}
</script>

<div class="flex gap-2">
	<div
		class="flex h-52 w-12 shrink-0 flex-col justify-between text-right text-[11px] leading-none text-zinc-500 tabular-nums"
		aria-hidden="true"
	>
		<span>{empty ? '' : compact.format(max)}</span>
		<span>{empty ? '' : compact.format(max / 2)}</span>
		<span>0</span>
	</div>

	<div class="min-w-0 flex-1">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			role="group"
			aria-label="Grafik penjualan harian. Gunakan panah kiri dan kanan untuk membaca per hari."
			tabindex="0"
			onkeydown={onKeydown}
			onmouseleave={() => (active = null)}
			onblur={() => (active = null)}
			class="relative flex h-52 items-end rounded-sm focus-visible:ring-2 focus-visible:ring-accent-600 focus-visible:outline-none"
		>
			<div class="pointer-events-none absolute inset-x-0 top-0 border-t border-zinc-100"></div>
			<div class="pointer-events-none absolute inset-x-0 top-1/2 border-t border-zinc-100"></div>
			<div class="pointer-events-none absolute inset-x-0 bottom-0 border-t border-zinc-300"></div>

			{#each days as day, i (day.date)}
				<!-- The whole column is the hover target, not just the bar. -->
				<div
					role="presentation"
					onmouseenter={() => (active = i)}
					class="relative flex h-full flex-1 items-end justify-center px-px {active === i
						? 'bg-zinc-100/80'
						: ''}"
				>
					{#if day.total > 0}
						<div
							class="w-full max-w-6 rounded-t-sm bg-accent-600"
							style="height: max(2px, {(day.total / max) * 100}%)"
						></div>
					{/if}
				</div>
			{/each}

			{#if shown && active !== null}
				<div
					class="pointer-events-none absolute top-0 z-10 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs whitespace-nowrap shadow-lifted"
					style="left: {((active + 0.5) / days.length) * 100}%; transform: translateX(-{((active +
						0.5) /
						days.length) *
						100}%)"
				>
					<p class="font-medium text-zinc-900">{formatPrice(shown.total)}</p>
					<p class="text-zinc-500">{dayLabel(shown.date)} · {shown.orders} pesanan</p>
				</div>
			{/if}

			{#if empty}
				<p class="absolute inset-0 flex items-center justify-center text-sm text-zinc-500">
					Belum ada penjualan dalam 30 hari terakhir.
				</p>
			{/if}
		</div>

		<div class="mt-2 flex justify-between text-[11px] text-zinc-500" aria-hidden="true">
			<span>{dayLabel(days[0].date)}</span>
			<span>{dayLabel(days[Math.floor(days.length / 2)].date)}</span>
			<span>{dayLabel(days[days.length - 1].date)}</span>
		</div>
		<p class="sr-only" aria-live="polite">
			{shown ? `${dayLabel(shown.date)}: ${formatPrice(shown.total)}, ${shown.orders} pesanan` : ''}
		</p>
	</div>
</div>

<details class="mt-3 text-sm">
	<summary class="cursor-pointer text-xs font-medium text-accent-700">Lihat sebagai tabel</summary>
	<div class="mt-2 max-h-56 overflow-y-auto">
		<table class="w-full text-left text-xs">
			<thead class="text-zinc-500">
				<tr>
					<th class="py-1 font-medium">Tanggal</th>
					<th class="py-1 text-right font-medium">Pesanan</th>
					<th class="py-1 text-right font-medium">Penjualan</th>
				</tr>
			</thead>
			<tbody class="tabular-nums">
				{#each days.toReversed() as day (day.date)}
					<tr class="border-t border-zinc-100">
						<td class="py-1">{dayLabel(day.date)}</td>
						<td class="py-1 text-right">{day.orders}</td>
						<td class="py-1 text-right">{formatPrice(day.total)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</details>
