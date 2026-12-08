import { apiFetch } from './client';

export type ShippingZone = {
	id: number;
	name: string;
	rate: number;
	is_active: boolean;
};

type ZoneInput = Omit<ShippingZone, 'id'>;

export function list(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: ShippingZone[] }>('/api/admin/shipping-zones', {
		token,
		fetch: fetchFn
	});
}

export function get(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: ShippingZone }>(`/api/admin/shipping-zones/${id}`, {
		token,
		fetch: fetchFn
	});
}

export function create(zone: ZoneInput, token: string) {
	return apiFetch<{ data: ShippingZone }>('/api/admin/shipping-zones', {
		method: 'POST',
		body: zone,
		token
	});
}

export function update(id: number, zone: ZoneInput, token: string) {
	return apiFetch<{ data: ShippingZone }>(`/api/admin/shipping-zones/${id}`, {
		method: 'PUT',
		body: zone,
		token
	});
}

export function remove(id: number, token: string) {
	return apiFetch<void>(`/api/admin/shipping-zones/${id}`, { method: 'DELETE', token });
}
