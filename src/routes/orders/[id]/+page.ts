import { get } from '$lib/api/orders';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, fetch }) => ({
	// Not awaited, so the page opens at once and shows its loader.
	order: get(params.id, auth.token!, fetch).then((result) => result.data)
});
