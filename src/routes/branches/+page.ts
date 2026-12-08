import { list } from '$lib/api/branches';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
	const { data: branches } = await list(auth.token!, fetch);

	return { branches };
};
