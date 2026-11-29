import { list } from '$lib/api/products';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const filters = {
		q: url.searchParams.get('q') ?? undefined,
		is_published: url.searchParams.has('is_published')
			? url.searchParams.get('is_published') === 'true'
			: undefined,
		// Defaults to active items only; 'all' (or any other value) drops the filter.
		suspended: (() => {
			const value = url.searchParams.get('suspended') ?? 'false';
			return value === 'true' ? true : value === 'false' ? false : undefined;
		})(),
		category: url.searchParams.get('category') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	const products = await list(filters, auth.token!, fetch);

	// The select's own value ('true' | 'false' | 'all'), kept separate from the API filter.
	const suspendedParam = url.searchParams.get('suspended') ?? 'false';

	return { products, filters, suspendedParam };
};
