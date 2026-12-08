import { list } from '$lib/api/branches';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ fetch }) => ({
	branches: list(auth.token!, fetch).then((result) => result.data)
});
