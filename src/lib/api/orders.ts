import { apiFetch } from './client';
import type { AdminOrder, Paginated } from './types';

export type OrderFilters = {
	q?: string;
	status?: string;
	branch_id?: string;
	accurate?: string;
	page?: number | string;
};

export function list(filters: OrderFilters, token: string, fetchFn?: typeof fetch) {
	return apiFetch<Paginated<AdminOrder>>('/api/admin/orders', {
		params: filters,
		token,
		fetch: fetchFn
	});
}

export function get(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: AdminOrder }>(`/api/admin/orders/${id}`, { token, fetch: fetchFn });
}

export function updateStatus(
	id: number | string,
	status: string,
	details: { note?: string; courier?: string; tracking_number?: string; pickup_code?: string },
	token: string,
	fetchFn?: typeof fetch
) {
	return apiFetch<{ data: AdminOrder }>(`/api/admin/orders/${id}`, {
		method: 'PATCH',
		body: { status, ...details },
		token,
		fetch: fetchFn
	});
}

export function setAccurateRecorded(id: number | string, recorded: boolean, token: string) {
	return apiFetch<{ data: AdminOrder }>(`/api/admin/orders/${id}/accurate-recorded`, {
		method: 'PUT',
		body: { recorded },
		token
	});
}
