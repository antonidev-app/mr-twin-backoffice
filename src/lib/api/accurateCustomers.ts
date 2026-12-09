import { apiFetch } from './client';
import type { AccurateCustomer, Paginated } from './types';

export type AccurateCustomerFilters = {
	q?: string;
	price_category_id?: string;
	conflict?: string;
	page?: string;
};

export function list(filters: AccurateCustomerFilters, token: string, fetchFn?: typeof fetch) {
	return apiFetch<Paginated<AccurateCustomer>>('/api/admin/accurate-customers', {
		params: filters,
		token,
		fetch: fetchFn
	});
}

export function sync(token: string) {
	return apiFetch<{ message: string }>('/api/admin/sync/customers', { method: 'POST', token });
}
