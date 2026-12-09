import { apiFetch } from './client';

export type Branch = {
	id: number;
	warehouse_name: string;
	name: string;
	address: string | null;
	city: string | null;
	phone: string | null;
	latitude: number | null;
	longitude: number | null;
	is_active: boolean;
	stocked_items: number;
	stock_synced_at: string | null;
	price_branch_id: number | null;
	price_branch_name: string | null;
};

export type BranchInput = Pick<
	Branch,
	| 'name'
	| 'address'
	| 'city'
	| 'phone'
	| 'latitude'
	| 'longitude'
	| 'is_active'
	| 'price_branch_id'
	| 'price_branch_name'
>;

export function listPriceBranches(token: string) {
	return apiFetch<{ data: { id: number; name: string }[] }>('/api/admin/branches/price-branches', {
		token
	});
}

export function list(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: Branch[] }>('/api/admin/branches', { token, fetch: fetchFn });
}

export function get(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: Branch }>(`/api/admin/branches/${id}`, { token, fetch: fetchFn });
}

export function update(id: number, branch: BranchInput, token: string) {
	return apiFetch<{ data: Branch }>(`/api/admin/branches/${id}`, {
		method: 'PUT',
		body: branch,
		token
	});
}

export function sync(token: string) {
	return apiFetch<{ message: string }>('/api/admin/branches/sync', { method: 'POST', token });
}
