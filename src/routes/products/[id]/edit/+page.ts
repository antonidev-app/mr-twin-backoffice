import { get } from '$lib/api/products';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, fetch }) => ({
	// Not awaited, so the page opens at once and shows its loader.
	product: get(params.id, auth.token!, fetch).then((result) => result.data)
});
