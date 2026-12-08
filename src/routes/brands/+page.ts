import { list } from '$lib/api/brands';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const brands = await list(
		{
			q: url.searchParams.get('q') ?? undefined,
			page: url.searchParams.get('page') ?? undefined,
			per_page: 10
		},
		auth.token!,
		fetch
	);

	return { brands };
};
