import { list as listBranches } from '$lib/api/branches';
import { list } from '$lib/api/orders';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const filters = {
		q: url.searchParams.get('q') ?? undefined,
		status: url.searchParams.get('status') ?? undefined,
		branch_id: url.searchParams.get('branch_id') ?? undefined,
		accurate: url.searchParams.get('accurate') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	const [orders, branches] = await Promise.all([
		list(filters, auth.token!, fetch),
		// Branch staff have one branch and nothing to filter by.
		auth.user?.branch ? { data: [] } : listBranches(auth.token!, fetch)
	]);

	return { orders, branches: branches.data.filter((branch) => branch.is_active) };
};
