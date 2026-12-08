import { get } from '$lib/api/shipping';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, fetch }) => ({
	// Not awaited, so the page opens at once and shows its loader.
	zone: get(params.id, auth.token!, fetch).then((result) => result.data)
});
