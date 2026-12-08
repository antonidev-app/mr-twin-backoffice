import { list } from '$lib/api/branches';
import { matches, paginate } from '$lib/list';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const { data } = await list(auth.token!, fetch);

	const q = url.searchParams.get('q');
	const status = url.searchParams.get('status');
	const rows = data.filter(
		(b) =>
			matches(q, b.name, b.warehouse_name, b.city) &&
			(!status || b.is_active === (status === 'active'))
	);

	return {
		branches: paginate(rows, url.searchParams.get('page')),
		activeCount: data.filter((b) => b.is_active).length
	};
};
