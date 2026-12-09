<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { PUBLIC_API_BASE_URL } from '$env/static/public';
	import { listDatabases, selectDatabase } from '$lib/api/accurate';
	import { ApiError } from '$lib/api/client';
	import { triggerCategories, triggerItems, triggerPriceCategories } from '$lib/api/sync';
	import type { AccurateDatabase } from '$lib/api/types';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import DashboardOverview from '$lib/components/DashboardOverview.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { formatDate, syncStatusClass } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const today = new Date().toLocaleDateString('id-ID', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});

	let databases = $state<AccurateDatabase[] | null>(null);
	let loadingDatabases = $state(false);
	let selecting = $state(false);
	let triggeringItems = $state(false);
	let triggeringCategories = $state(false);
	let triggeringPriceCategories = $state(false);

	async function loadDatabases() {
		loadingDatabases = true;
		try {
			const result = await listDatabases(auth.token!);
			databases = result.data;
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal memuat daftar database.', 'error');
		} finally {
			loadingDatabases = false;
		}
	}

	async function pickDatabase(db: AccurateDatabase) {
		selecting = true;
		try {
			await selectDatabase({ id_db: String(db.id), db_alias: db.alias }, auth.token!);
			toast.show(`Terhubung ke database "${db.alias}".`);
			databases = null;
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal memilih database.', 'error');
		} finally {
			selecting = false;
		}
	}

	async function runTriggerItems() {
		triggeringItems = true;
		try {
			await triggerItems(auth.token!);
			toast.show('Sync item dijadwalkan. Pastikan queue worker jalan untuk memprosesnya.');
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menjadwalkan sync.', 'error');
		} finally {
			triggeringItems = false;
		}
	}

	async function runTriggerCategories() {
		triggeringCategories = true;
		try {
			await triggerCategories(auth.token!);
			toast.show('Sync kategori dijadwalkan. Pastikan queue worker jalan untuk memprosesnya.');
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menjadwalkan sync.', 'error');
		} finally {
			triggeringCategories = false;
		}
	}

	async function runTriggerPriceCategories() {
		triggeringPriceCategories = true;
		try {
			await triggerPriceCategories(auth.token!);
			toast.show(
				'Sync price category dijadwalkan. Pastikan queue worker jalan untuk memprosesnya.'
			);
			await invalidateAll();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menjadwalkan sync.', 'error');
		} finally {
			triggeringPriceCategories = false;
		}
	}
</script>

<svelte:head>
	<title>Dashboard — Mr. Twin Admin</title>
</svelte:head>

<div class="page space-y-6">
	<div>
		<h1 class="text-2xl font-semibold tracking-tight text-zinc-900">
			Halo, {auth.user?.name ?? 'Admin'}
		</h1>
		<p class="mt-1 text-sm text-zinc-600">Ringkasan toko per {today}</p>
	</div>

	<DashboardOverview summary={data.summary} />

	<section class="surface p-6">
		<h2 class="mb-4 text-sm font-semibold text-zinc-700">Koneksi Accurate</h2>

		<div class="mb-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
			<div>
				<p class="text-xs text-zinc-500">Status</p>
				<p class="font-medium {data.connection.connected ? 'text-green-700' : 'text-red-600'}">
					{data.connection.connected ? 'Terhubung' : 'Belum terhubung'}
				</p>
			</div>
			<div>
				<p class="text-xs text-zinc-500">Database</p>
				<p class="font-medium text-zinc-900">{data.connection.db_alias ?? '—'}</p>
			</div>
			<div>
				<p class="text-xs text-zinc-500">Token Berlaku Hingga</p>
				<p class="font-medium text-zinc-900">
					{data.connection.token_expires_at ? formatDate(data.connection.token_expires_at) : '—'}
				</p>
			</div>
			<div>
				<p class="text-xs text-zinc-500">Error Terakhir</p>
				<p class="font-medium text-zinc-900">{data.connection.last_refresh_error ?? '—'}</p>
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<Button
				href="{PUBLIC_API_BASE_URL}/accurate/connect"
				target="_blank"
				rel="noopener noreferrer external"
			>
				Hubungkan ke Accurate
			</Button>
			<Button onclick={loadDatabases} disabled={loadingDatabases} variant="outline">
				{loadingDatabases ? 'Memuat...' : 'Muat Daftar Database'}
			</Button>
		</div>
		<p class="mt-3 text-xs text-zinc-500">
			Setelah login Accurate berhasil di tab baru, kembali ke sini dan klik "Muat Daftar Database".
		</p>

		{#if databases}
			<div class="mt-4 space-y-2">
				{#each databases as db (db.id)}
					<div class="flex items-center justify-between rounded-lg bg-zinc-50 p-3 text-sm">
						<span class="font-medium text-zinc-800">{db.alias}</span>
						<Button
							onclick={() => pickDatabase(db)}
							disabled={selecting}
							class="px-3 py-1.5 text-xs"
						>
							Pilih
						</Button>
					</div>
				{/each}
			</div>
		{/if}
	</section>

	<section class="surface p-6">
		<h2 class="mb-4 text-sm font-semibold text-zinc-700">Sinkronisasi Data</h2>

		<div class="mb-5 grid gap-4 text-sm sm:grid-cols-3">
			<div class="rounded-lg bg-zinc-50 p-4">
				<p class="text-xs text-zinc-500">Total Item Tersinkron</p>
				<p class="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
					{data.syncStatus.items.total}
				</p>
			</div>
			<div class="rounded-lg bg-zinc-50 p-4">
				<p class="text-xs text-zinc-500">Total Kategori Tersinkron</p>
				<p class="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
					{data.syncStatus.categories.total}
				</p>
			</div>
			<div class="rounded-lg bg-zinc-50 p-4">
				<p class="text-xs text-zinc-500">Total Price Category Tersinkron</p>
				<p class="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
					{data.syncStatus.price_categories.total}
				</p>
			</div>
		</div>

		<div class="flex flex-wrap gap-3">
			<Button onclick={runTriggerItems} disabled={triggeringItems}>
				{triggeringItems ? 'Menjadwalkan...' : 'Sync Item Sekarang'}
			</Button>
			<Button onclick={runTriggerCategories} disabled={triggeringCategories} variant="outline">
				{triggeringCategories ? 'Menjadwalkan...' : 'Sync Kategori Sekarang'}
			</Button>
			<Button
				onclick={runTriggerPriceCategories}
				disabled={triggeringPriceCategories}
				variant="outline"
			>
				{triggeringPriceCategories ? 'Menjadwalkan...' : 'Sync Price Category Sekarang'}
			</Button>
		</div>
	</section>

	<section aria-labelledby="logs-heading">
		<h2 id="logs-heading" class="mb-3 text-sm font-semibold text-zinc-700">Log Sinkronisasi</h2>

		<FilterBar>
			<select name="type" aria-label="Tipe sinkronisasi" class="field w-auto">
				<option value="">Semua tipe</option>
				<option value="items">Item</option>
				<option value="categories">Kategori</option>
				<option value="price_categories">Price category</option>
				<option value="customers">Customer</option>
			</select>
			<select name="status" aria-label="Status sinkronisasi" class="field w-auto">
				<option value="">Semua status</option>
				<option value="running">Running</option>
				<option value="success">Success</option>
				<option value="failed">Failed</option>
			</select>
		</FilterBar>

		<DataTable
			columns={[
				{ key: 'type', label: 'Tipe' },
				{ key: 'status', label: 'Status' },
				{ key: 'count', label: 'Jumlah' },
				{ key: 'started', label: 'Mulai' }
			]}
			rows={data.syncLogs.data}
			empty="Belum ada log sinkronisasi."
		>
			{#snippet cell(log, key)}
				{#if key === 'type'}
					<span class="capitalize">{log.type.replace('_', ' ')}</span>
				{:else if key === 'status'}
					<Badge class={syncStatusClass(log.status)}>{log.status}</Badge>
					{#if log.error_message}
						<span class="mt-1 block text-xs text-red-600 md:max-w-md">{log.error_message}</span>
					{/if}
				{:else if key === 'count'}
					<span class="font-mono tabular-nums">{log.synced_count ?? '—'}</span>
				{:else}
					<span class="text-zinc-500">{formatDate(log.started_at)}</span>
				{/if}
			{/snippet}
		</DataTable>

		<Pagination meta={data.syncLogs} />
	</section>
</div>
