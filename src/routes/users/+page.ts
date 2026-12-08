import { list as listBranches } from '$lib/api/branches';
import { list } from '$lib/api/users';
import { matches, paginate } from '$lib/list';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const [users, branches] = await Promise.all([
		list(auth.token!, fetch),
		listBranches(auth.token!, fetch)
	]);

	const q = url.searchParams.get('q');
	const access = url.searchParams.get('access');
	const rows = users.data.filter(
		(user) =>
			matches(q, user.name, user.email) &&
			(!access || String(user.branch?.id ?? 'central') === access)
	);

	return {
		users: paginate(rows, url.searchParams.get('page')),
		total: users.data.length,
		// Only branches an account can actually be filtered by.
		branches: branches.data.filter((b) => users.data.some((u) => u.branch?.id === b.id))
	};
};
