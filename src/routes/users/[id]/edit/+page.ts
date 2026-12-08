import { list } from '$lib/api/branches';
import { get } from '$lib/api/users';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, fetch }) => ({
	record: Promise.all([get(params.id, auth.token!, fetch), list(auth.token!, fetch)]).then(
		([user, branches]) => ({ user: user.data, branches: branches.data })
	)
});
