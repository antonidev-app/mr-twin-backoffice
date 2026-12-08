import { apiFetch } from './client';
import type { AdminBrand } from './types';

export type BrandPage = {
	data: AdminBrand[];
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
	from: number | null;
	to: number | null;
};

export function list(
	filters: { q?: string; page?: string; per_page?: number },
	token: string,
	fetchFn?: typeof fetch
) {
	return apiFetch<BrandPage>('/api/admin/brands', { params: filters, token, fetch: fetchFn });
}

export function names(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: string[] }>('/api/admin/brands/names', { token, fetch: fetchFn });
}

export function get(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: AdminBrand }>(`/api/admin/brands/${id}`, { token, fetch: fetchFn });
}

export type BrandPayload = {
	name: string;
	logo: File | null;
	logoUrl: string;
	removeLogo: boolean;
};

function toFormData(payload: BrandPayload) {
	const formData = new FormData();
	formData.append('name', payload.name);
	if (payload.logo) formData.append('logo', payload.logo);
	else if (payload.logoUrl) formData.append('logo_url', payload.logoUrl);
	if (payload.removeLogo) formData.append('remove_logo', '1');
	return formData;
}

export function create(payload: BrandPayload, token: string) {
	return apiFetch<{ data: AdminBrand }>('/api/admin/brands', {
		method: 'POST',
		body: toFormData(payload),
		token
	});
}

export function update(id: number | string, payload: BrandPayload, token: string) {
	// A plain POST: PHP only reads multipart bodies on POST.
	return apiFetch<{ data: AdminBrand }>(`/api/admin/brands/${id}`, {
		method: 'POST',
		body: toFormData(payload),
		token
	});
}

export function remove(id: number | string, token: string) {
	return apiFetch<null>(`/api/admin/brands/${id}`, { method: 'DELETE', token });
}
