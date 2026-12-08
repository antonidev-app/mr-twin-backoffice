import type { PaginationMeta } from '$lib/api/types';

/** Paging for the short lists the API returns whole (accounts, zones, branches). */
export function paginate<T>(rows: T[], page: string | null, perPage = 10) {
	const lastPage = Math.max(1, Math.ceil(rows.length / perPage));
	const current = Math.min(lastPage, Math.max(1, Number(page) || 1));
	const start = (current - 1) * perPage;
	const data = rows.slice(start, start + perPage);

	const meta: PaginationMeta = {
		current_page: current,
		last_page: lastPage,
		per_page: perPage,
		total: rows.length,
		from: data.length ? start + 1 : null,
		to: data.length ? start + data.length : null
	};

	return { data, meta };
}

/** Case-insensitive "contains" across the given texts. */
export function matches(term: string | null, ...texts: (string | null | undefined)[]) {
	return !term || texts.join(' ').toLowerCase().includes(term.toLowerCase());
}
