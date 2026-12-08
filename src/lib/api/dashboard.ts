import { apiFetch } from './client';

export type DailySales = { date: string; total: number; orders: number };

export type DashboardSummary = {
	/** Last 30 days of paid, not cancelled orders, against the 30 days before. */
	sales: {
		total: number;
		previous_total: number;
		orders: number;
		previous_orders: number;
		daily: DailySales[];
	};
	customers: { total: number; new: number };
	catalog: { published: number; active_items: number; without_image: number };
	todo: { to_process: number; returns_requested: number; refunds_due: number; unrecorded: number };
	order_statuses: Record<string, number>;
	recent_orders: {
		id: number;
		order_number: string;
		customer_name: string;
		total_amount: number;
		status: string;
		fulfillment_method: string;
		created_at: string;
	}[];
	top_products: { item_name: string; quantity: number; total: number }[];
	low_stock: { id: number; name: string; stock: number }[];
};

export function summary(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: DashboardSummary }>('/api/admin/dashboard', { token, fetch: fetchFn });
}
