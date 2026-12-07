import { list } from '$lib/api/shipping';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
	const { data: zones } = await list(auth.token!, fetch);

	return { zones };
};
