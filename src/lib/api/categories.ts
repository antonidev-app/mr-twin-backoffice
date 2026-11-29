import { apiFetch } from './client';

export function suggest(q: string, token: string) {
	return apiFetch<{ data: string[] }>('/api/admin/categories/suggest', {
		params: { q },
		token
	});
}
