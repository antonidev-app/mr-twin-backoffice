import { apiFetch } from './client';
import type { Paginated } from './types';

export type OrderReturn = {
	id: number;
	return_number: string;
	status: 'requested' | 'approved' | 'rejected' | 'received';
	reason: string;
	description: string | null;
	photos: string[];
	admin_note: string | null;
	refund_amount: number;
	refunded_at: string | null;
	created_at: string;
	items: {
		id: number;
		item_name: string;
		sku: string | null;
		quantity: number;
		restockable: boolean | null;
	}[];
	order: {
		id: number;
		order_number: string;
		customer_name: string;
		accurate_recorded_at: string | null;
	};
};

export const RETURN_STATUS_LABELS: Record<string, string> = {
	requested: 'Menunggu',
	approved: 'Disetujui',
	rejected: 'Ditolak',
	received: 'Diterima'
};

export const RETURN_REASON_LABELS: Record<string, string> = {
	damaged: 'Barang rusak',
	wrong_item: 'Salah kirim',
	not_as_described: 'Tidak sesuai deskripsi'
};

export function list(
	filters: { q?: string; status?: string; page?: string },
	token: string,
	fetchFn?: typeof fetch
) {
	return apiFetch<Paginated<OrderReturn>>('/api/admin/returns', {
		params: filters,
		token,
		fetch: fetchFn
	});
}

export function get(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: OrderReturn }>(`/api/admin/returns/${id}`, { token, fetch: fetchFn });
}

export function update(
	id: number,
	body: {
		status: string;
		admin_note?: string;
		items?: { id: number; restockable: boolean }[];
	},
	token: string
) {
	return apiFetch<{ data: OrderReturn }>(`/api/admin/returns/${id}`, {
		method: 'PATCH',
		body,
		token
	});
}

export function setRefunded(id: number, refunded: boolean, token: string) {
	return apiFetch<{ data: OrderReturn }>(`/api/admin/returns/${id}/refund`, {
		method: 'PUT',
		body: { refunded },
		token
	});
}
