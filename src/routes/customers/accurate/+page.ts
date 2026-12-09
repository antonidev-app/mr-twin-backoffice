import { list } from '$lib/api/accurateCustomers';
import { listPriceCategories } from '$lib/api/customers';
import { status } from '$lib/api/sync';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const filters = {
		q: url.searchParams.get('q') ?? undefined,
		price_category_id: url.searchParams.get('price_category_id') ?? undefined,
		conflict: url.searchParams.get('conflict') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	const [customers, priceCategories, syncStatus] = await Promise.all([
		list(filters, auth.token!, fetch),
		listPriceCategories(auth.token!, fetch),
		status(auth.token!, fetch)
	]);

	return { customers, priceCategories, lastSync: syncStatus.customers.last_log };
};
