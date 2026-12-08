import { apiFetch } from './client';
import type { PaginationMeta, SyncLog, SyncStatus } from './types';

export function triggerItems(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ message: string }>('/api/admin/sync/items', {
		method: 'POST',
		token,
		fetch: fetchFn
	});
}

export function triggerCategories(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ message: string }>('/api/admin/sync/categories', {
		method: 'POST',
		token,
		fetch: fetchFn
	});
}

export function triggerPriceCategories(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ message: string }>('/api/admin/sync/price-categories', {
		method: 'POST',
		token,
		fetch: fetchFn
	});
}

/** This endpoint returns Laravel's flat paginator, with no `meta` wrapper. */
export function logs(
	filters: { type?: string; status?: string; page?: string },
	token: string,
	fetchFn?: typeof fetch
) {
	return apiFetch<PaginationMeta & { data: SyncLog[] }>('/api/admin/sync/logs', {
		params: filters,
		token,
		fetch: fetchFn
	});
}

export function status(token: string, fetchFn?: typeof fetch) {
	return apiFetch<SyncStatus>('/api/admin/sync/status', { token, fetch: fetchFn });
}
