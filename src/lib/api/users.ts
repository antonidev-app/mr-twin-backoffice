import { apiFetch } from './client';
import type { AdminUser } from './types';

export type UserInput = {
	name: string;
	email: string;
	/** Required for a new account; empty keeps the current one. */
	password?: string;
	branch_id: number | null;
};

export function list(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: AdminUser[] }>('/api/admin/users', { token, fetch: fetchFn });
}

export function get(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: AdminUser }>(`/api/admin/users/${id}`, { token, fetch: fetchFn });
}

export function create(user: UserInput, token: string) {
	return apiFetch<{ data: AdminUser }>('/api/admin/users', { method: 'POST', body: user, token });
}

export function update(id: number, user: UserInput, token: string) {
	return apiFetch<{ data: AdminUser }>(`/api/admin/users/${id}`, {
		method: 'PUT',
		body: user,
		token
	});
}

export function remove(id: number, token: string) {
	return apiFetch<void>(`/api/admin/users/${id}`, { method: 'DELETE', token });
}
