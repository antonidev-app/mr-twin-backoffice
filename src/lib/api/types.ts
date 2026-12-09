export type PaginationLinks = {
	first: string | null;
	last: string | null;
	prev: string | null;
	next: string | null;
};

export type PaginationMeta = {
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
	from: number | null;
	to: number | null;
};

export type Paginated<T> = {
	data: T[];
	links: PaginationLinks;
	meta: PaginationMeta;
};

export type AdminUser = {
	id: number;
	name: string;
	email: string;
	/** Set for branch staff; null or absent for a central admin. */
	branch?: { id: number; name: string } | null;
};

export type ProductCuration = {
	is_published: boolean;
	display_name: string | null;
	description: string | null;
	images: string[];
	display_category: string | null;
	brand: string | null;
	sort_order: number;
};

export type AiDraft = {
	display_name: string;
	description: string;
	display_category: string;
	brand: string;
	sources: string[];
};

export type TierPrice = {
	price_category: string | null;
	is_default?: boolean;
	price: number;
};

export type AdminProduct = {
	id: number;
	accurate_id: number;
	sku: string | null;
	name: string;
	unit_price: number;
	stock: number;
	item_type: string | null;
	suspended: boolean;
	category?: string | null;
	last_synced_at: string | null;
	product_display: ProductCuration | null;
	tier_prices?: TierPrice[];
};

export type AdminOrderItem = {
	id: number;
	item_name: string;
	sku: string | null;
	unit_price: number;
	quantity: number;
	subtotal: number;
};

export type PriceCategory = {
	id: number;
	accurate_id: number;
	name: string | null;
	is_default: boolean;
};

export type AdminCustomer = {
	company_name: string | null;
	tax_id: string | null;
	id: number;
	name: string;
	email: string | null;
	phone: string | null;
	verified_phone: string | null;
	verified_email: string | null;
	tier_set_by_admin: boolean;
	price_category_id?: number | null;
	price_category?: PriceCategory | null;
};

export type OrderHistory = {
	id: number;
	from_status: string | null;
	to_status: string;
	actor_type: 'admin' | 'customer' | 'system';
	actor_name: string | null;
	note: string | null;
	created_at: string;
};

export type AdminOrder = {
	id: number;
	order_number: string;
	status: string;
	payment_status: string;
	payment_method: string | null;
	paid_at: string | null;
	total_amount: number;
	shipping_name: string;
	shipping_phone: string;
	/** Null for pickup orders. */
	shipping_address: string | null;
	fulfillment_method: 'delivery' | 'pickup';
	created_at: string;
	customer: AdminCustomer;
	items: AdminOrderItem[];
	company_name: string | null;
	tax_id: string | null;
	shipping_zone_name: string | null;
	shipping_cost: number;
	courier: string | null;
	tracking_number: string | null;
	shipped_at: string | null;
	accurate_recorded_at: string | null;
	allowed_statuses: string[];
	/** Null for orders placed before branches existed. */
	branch_name: string | null;
	/** Only present on the order detail endpoints. */
	branch?: {
		id: number;
		name: string;
		address: string | null;
		city: string | null;
		phone: string | null;
	} | null;
	/** Only present on the order detail endpoints. */
	history?: OrderHistory[];
	seller: { name: string; address: string | null };
};

export type AdminBanner = {
	id: number;
	title: string;
	image: string | null;
	link_url: string | null;
	is_active: boolean;
	sort_order: number;
	created_at: string;
};

export type SyncLog = {
	id: number;
	type: 'items' | 'categories' | 'price_categories' | 'customers';
	status: 'running' | 'success' | 'failed';
	synced_count: number | null;
	error_message: string | null;
	started_at: string;
	finished_at: string | null;
};

export type SyncStatus = {
	items: { total: number; last_log: SyncLog | null };
	categories: { total: number; last_log: SyncLog | null };
	price_categories: { total: number; last_log: SyncLog | null };
	customers: { total: number; last_log: SyncLog | null };
};

export type AccurateCustomer = {
	id: number;
	customer_no: string | null;
	name: string | null;
	email: string | null;
	phone: string | null;
	price_category: string | null;
	suspended: boolean;
	tier_conflict: boolean;
};

export type ConnectionStatus = {
	connected: boolean;
	id_db: string | null;
	db_alias: string | null;
	token_expires_at: string | null;
	last_refreshed_at: string | null;
	last_refresh_error: string | null;
};

export type AccurateDatabase = {
	id: number;
	alias: string;
	admin: boolean;
	trial: boolean;
	expired: boolean;
};

export type ImageSuggestion = {
	image_url: string;
	page_url: string;
	title: string;
	host: string;
	width: number;
	height: number;
	bytes: number;
};

export type AdminBrand = {
	id: number;
	name: string;
	logo: string | null;
	products_count: number;
};
