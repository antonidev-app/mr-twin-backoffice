import { list } from '$lib/api/shipping';
import { matches, paginate } from '$lib/list';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const { data } = await list(auth.token!, fetch);

	const q = url.searchParams.get('q');
	const status = url.searchParams.get('status');
	const rows = data.filter(
		(zone) => matches(q, zone.name) && (!status || zone.is_active === (status === 'active'))
	);

	return { zones: paginate(rows, url.searchParams.get('page')) };
};
