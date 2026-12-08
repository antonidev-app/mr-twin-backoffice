import { status as getConnectionStatus } from '$lib/api/accurate';
import { summary as getSummary } from '$lib/api/dashboard';
import { logs as getSyncLogs, status as getSyncStatus } from '$lib/api/sync';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const token = auth.token!;

	const [summary, connection, syncStatus, syncLogs] = await Promise.all([
		getSummary(token, fetch),
		getConnectionStatus(token, fetch),
		getSyncStatus(token, fetch),
		getSyncLogs(
			{
				type: url.searchParams.get('type') ?? undefined,
				status: url.searchParams.get('status') ?? undefined,
				page: url.searchParams.get('page') ?? undefined
			},
			token,
			fetch
		)
	]);

	return { summary: summary.data, connection, syncStatus, syncLogs };
};
