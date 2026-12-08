import { get, listPriceCategories } from '$lib/api/customers';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, fetch }) => ({
	record: Promise.all([
		get(params.id, auth.token!, fetch),
		listPriceCategories(auth.token!, fetch)
	]).then(([customer, priceCategories]) => ({ customer: customer.data, priceCategories }))
});
