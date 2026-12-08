import { list as listBranches } from '$lib/api/branches';
import { list } from '$lib/api/users';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
	const [users, branches] = await Promise.all([
		list(auth.token!, fetch),
		listBranches(auth.token!, fetch)
	]);

	return { users: users.data, branches: branches.data };
};
