<script lang="ts">
	import './layout.css';
	import { afterNavigate, goto, invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import { me } from '$lib/api/auth';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import favicon from '$lib/assets/favicon.svg';
	import ToastStack from '$lib/components/ToastStack.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import { auth } from '$lib/stores/auth.svelte';

	let { children } = $props();

	let menuOpen = $state(false);
	afterNavigate(() => (menuOpen = false));

	const allItems = [
		{ href: resolve('/'), label: 'Dashboard', icon: 'dashboard' as const },
		{ href: resolve('/products'), label: 'Produk', icon: 'products' as const },
		{ href: resolve('/banners'), label: 'Banner', icon: 'banner' as const },
		{ href: resolve('/brands'), label: 'Brand', icon: 'brand' as const },
		{ href: resolve('/orders'), label: 'Pesanan', icon: 'orders' as const },
		{ href: resolve('/returns'), label: 'Retur', icon: 'orders' as const },
		{ href: resolve('/customers'), label: 'Customer', icon: 'customers' as const },
		{ href: resolve('/shipping'), label: 'Ongkos Kirim', icon: 'orders' as const },
		{ href: resolve('/branches'), label: 'Cabang', icon: 'dashboard' as const },
		{ href: resolve('/users'), label: 'Akun', icon: 'customers' as const }
	];

	let navItems = $derived(
		auth.user?.branch
			? allItems.filter(
					(item) => item.href === resolve('/orders') || item.href === resolve('/returns')
				)
			: allItems
	);

	// The saved session may predate a change of role.
	onMount(() => {
		const token = auth.token;
		if (!token) return;

		me(token)
			.then(({ user }) => {
				const changed = auth.user?.branch?.id !== user.branch?.id;
				auth.setSession(token, user);
				if (changed) invalidateAll();
			})
			.catch(() => {});
	});

	function isActive(href: string) {
		const path = page.url.pathname;
		return href === resolve('/') ? path === href : path === href || path.startsWith(`${href}/`);
	}

	function handleLogout() {
		auth.clear();
		goto(resolve('/login'));
	}
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (menuOpen = false)} />

{#if auth.isLoggedIn && page.url.pathname !== '/login'}
	<div
		class="fixed inset-0 flex flex-col gap-3 overflow-hidden bg-canvas p-3 lg:flex-row print:static print:block print:overflow-visible print:bg-white print:p-0"
	>
		<header class="surface flex shrink-0 items-center gap-3 px-3 py-2 lg:hidden print:hidden">
			<button
				type="button"
				onclick={() => (menuOpen = true)}
				aria-label="Buka menu"
				aria-expanded={menuOpen}
				class="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-700 hover:bg-zinc-100"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					class="h-6 w-6"
				>
					<path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
				</svg>
			</button>
			<Logo class="h-8 w-8" />
			<span class="text-sm font-semibold tracking-tight text-zinc-900">Mr. Twin Admin</span>
		</header>

		{#if menuOpen}
			<button
				type="button"
				aria-label="Tutup menu"
				onclick={() => (menuOpen = false)}
				class="fixed inset-0 z-30 bg-zinc-900/40 lg:hidden"
			></button>
		{/if}

		<aside
			class="surface w-60 shrink-0 flex-col max-lg:fixed max-lg:inset-y-3 max-lg:left-3 max-lg:z-40 lg:flex print:hidden {menuOpen
				? 'flex'
				: 'hidden'}"
		>
			<div class="flex shrink-0 items-center gap-2.5 px-5 py-5">
				<Logo class="h-9 w-9" />
				<span class="text-sm font-semibold tracking-tight text-zinc-900">Mr. Twin Admin</span>
			</div>

			<nav class="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-3 text-sm">
				{#each navItems as item (item.href)}
					<a
						href={item.href}
						class="flex items-center gap-2.5 rounded-lg px-4 py-2.5 font-medium transition active:scale-[0.98] {isActive(
							item.href
						)
							? 'bg-accent-600 text-white shadow-resting'
							: 'text-zinc-600 hover:bg-zinc-100'}"
					>
						<Icon name={item.icon} class="h-4.5 w-4.5 shrink-0" />
						{item.label}
					</a>
				{/each}
			</nav>

			<div class="m-3 shrink-0 rounded-lg bg-zinc-100 p-3">
				<div class="flex items-center gap-2.5 px-1">
					<span
						class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-100 text-sm font-semibold text-accent-700"
						aria-hidden="true"
					>
						{(auth.user?.email ?? '?').charAt(0).toUpperCase()}
					</span>
					<p class="min-w-0 truncate text-xs text-zinc-500">
						{auth.user?.email}
						{#if auth.user?.branch}
							<span class="block truncate font-medium text-zinc-700">{auth.user.branch.name}</span>
						{/if}
					</p>
				</div>
				<button
					onclick={handleLogout}
					class="mt-2 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-600 transition hover:bg-white active:scale-[0.98]"
				>
					<Icon name="logout" class="h-4.5 w-4.5 shrink-0" />
					Logout
				</button>
			</div>
		</aside>

		<main
			class="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain rounded-lg print:overflow-visible"
		>
			{@render children()}
		</main>
	</div>
{:else}
	{@render children()}
{/if}

<ToastStack />
