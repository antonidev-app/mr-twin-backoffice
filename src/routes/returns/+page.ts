import { list } from '$lib/api/returns';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const filters = {
		q: url.searchParams.get('q') ?? undefined,
		status: url.searchParams.get('status') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	return { returns: await list(filters, auth.token!, fetch) };
};
