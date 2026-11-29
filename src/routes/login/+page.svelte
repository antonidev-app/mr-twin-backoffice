<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { login } from '$lib/api/auth';
	import { ApiError } from '$lib/api/client';
	import { auth } from '$lib/stores/auth.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Button from '$lib/components/Button.svelte';

	let email = $state('');
	let password = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			const { user, token } = await login({ email, password });
			auth.setSession(token, user);
			goto(resolve('/'));
		} catch (err) {
			errorMessage = err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Login — Mr. Twin Admin</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-zinc-100 px-3 py-8">
	<div class="surface w-full max-w-md p-7 sm:p-9">
		<Logo class="mb-5 h-10 w-10" />
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-zinc-900">Mr. Twin Admin</h1>
		<p class="mb-7 text-sm text-zinc-500">Masuk untuk mengelola katalog dan pesanan.</p>

		{#if errorMessage}
			<div class="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
				{errorMessage}
			</div>
		{/if}

		<form onsubmit={submit} class="space-y-4">
			<div>
				<label for="email" class="mb-1.5 block text-sm font-medium text-zinc-700">Email</label>
				<input id="email" type="email" required bind:value={email} class="field" />
			</div>
			<div>
				<label for="password" class="mb-1.5 block text-sm font-medium text-zinc-700">Password</label
				>
				<input id="password" type="password" required bind:value={password} class="field" />
			</div>
			<Button type="submit" disabled={submitting} class="w-full">
				{submitting ? 'Memproses...' : 'Login'}
			</Button>
		</form>
	</div>
</div>
