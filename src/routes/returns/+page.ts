import { list } from '$lib/api/returns';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const filters = {
		status: url.searchParams.get('status') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	const returns = await list(filters, auth.token!, fetch);

	return { returns, filters };
};
