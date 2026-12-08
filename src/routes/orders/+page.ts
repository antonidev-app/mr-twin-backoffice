import { list as listBranches } from '$lib/api/branches';
import { list } from '$lib/api/orders';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const filters = {
		status: url.searchParams.get('status') ?? undefined,
		branch_id: url.searchParams.get('branch_id') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	const [orders, branches] = await Promise.all([
		list(filters, auth.token!, fetch),
		// Branch staff have one branch and nothing to filter by.
		auth.user?.branch ? { data: [] } : listBranches(auth.token!, fetch)
	]);

	return { orders, filters, branches: branches.data.filter((branch) => branch.is_active) };
};
