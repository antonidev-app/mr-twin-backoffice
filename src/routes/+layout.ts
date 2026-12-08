import { redirect } from '@sveltejs/kit';
import { auth } from '$lib/stores/auth.svelte';
import type { LayoutLoad } from './$types';

export const ssr = false;

export const load: LayoutLoad = ({ url }) => {
	if (!auth.isLoggedIn && url.pathname !== '/login') {
		redirect(302, '/login');
	}
	if (auth.isLoggedIn && url.pathname === '/login') {
		redirect(302, '/');
	}
	// Branch staff only have orders and returns; the API refuses the rest anyway.
	if (auth.user?.branch && !/^\/(orders|returns)(\/|$)/.test(url.pathname)) {
		redirect(302, '/orders');
	}
};
