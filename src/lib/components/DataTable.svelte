<!-- A table from `md` up; one card per row below that. -->
<script lang="ts" generics="Row extends { id: number }">
	import type { Snippet } from 'svelte';

	let {
		columns,
		rows,
		cell,
		empty
	}: {
		/** The column keyed `actions` is the row's buttons: no label, right aligned. */
		columns: { key: string; label: string }[];
		rows: Row[];
		cell: Snippet<[Row, string]>;
		empty: string;
	} = $props();
</script>

{#if rows.length === 0}
	<p class="surface px-6 py-12 text-center text-sm text-zinc-500">{empty}</p>
{:else}
	<div
		class="md:overflow-x-auto md:rounded-lg md:border md:border-zinc-200 md:bg-white md:shadow-resting"
	>
		<table class="w-full text-left text-sm max-md:block">
			<thead class="max-md:hidden">
				<tr class="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-600">
					{#each columns as column (column.key)}
						<th class="px-4 py-3 font-medium whitespace-nowrap">
							{#if column.key === 'actions'}
								<span class="sr-only">{column.label}</span>
							{:else}
								{column.label}
							{/if}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody class="max-md:grid max-md:gap-3">
				{#each rows as row (row.id)}
					<tr
						class="border-zinc-100 transition max-md:block max-md:rounded-lg max-md:border max-md:border-zinc-200 max-md:bg-white max-md:p-4 max-md:shadow-resting md:border-b md:last:border-0 md:hover:bg-zinc-50"
					>
						{#each columns as column (column.key)}
							{#if column.key === 'actions'}
								<td
									class="max-md:mt-2 max-md:block max-md:border-t max-md:border-zinc-100 max-md:pt-3 md:px-4 md:py-3"
								>
									<div class="flex items-center justify-end gap-4 whitespace-nowrap">
										{@render cell(row, column.key)}
									</div>
								</td>
							{:else}
								<td
									class="max-md:flex max-md:items-start max-md:justify-between max-md:gap-4 max-md:py-1.5 md:px-4 md:py-3"
								>
									<span class="shrink-0 text-xs font-medium text-zinc-500 md:hidden">
										{column.label}
									</span>
									<div class="min-w-0 wrap-break-word max-md:text-right">
										{@render cell(row, column.key)}
									</div>
								</td>
							{/if}
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}
