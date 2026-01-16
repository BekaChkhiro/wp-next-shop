/**
 * WooCommerce TypeScript Types
 * Based on WooCommerce REST API v3 and Store API v1
 */

// ============================================
// Common Types
// ============================================

export interface WCImage {
  id: number;
  src: string;
  name: string;
  alt: string;
}

export interface WCDimensions {
  length: string;
  width: string;
  height: string;
}

export interface WCCategory {
  id: number;
  name: string;
  slug: string;
}

export interface WCAttribute {
  id: number;
  name: string;
  slug: string;
  position: number;
  visible: boolean;
  variation: boolean;
  options: string[];
}

export interface WCMeta {
  id: number;
  key: string;
  value: string;
}

// ============================================
// Product Types (REST API)
// ============================================

export interface WCProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  date_created: string;
  date_modified: string;
  type: "simple" | "variable" | "grouped" | "external";
  status: "publish" | "draft" | "pending" | "private";
  featured: boolean;
  catalog_visibility: "visible" | "catalog" | "search" | "hidden";
  description: string;
  short_description: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  purchasable: boolean;
  total_sales: number;
  virtual: boolean;
  downloadable: boolean;
  tax_status: "taxable" | "shipping" | "none";
  tax_class: string;
  manage_stock: boolean;
  stock_quantity: number | null;
  stock_status: "instock" | "outofstock" | "onbackorder";
  backorders: "no" | "notify" | "yes";
  backorders_allowed: boolean;
  backordered: boolean;
  weight: string;
  dimensions: WCDimensions;
  shipping_class: string;
  shipping_class_id: number;
  reviews_allowed: boolean;
  average_rating: string;
  rating_count: number;
  parent_id: number;
  categories: WCCategory[];
  tags: { id: number; name: string; slug: string }[];
  images: WCImage[];
  attributes: WCAttribute[];
  default_attributes: { id: number; name: string; option: string }[];
  variations: number[];
  grouped_products: number[];
  menu_order: number;
  meta_data: WCMeta[];
  // Price HTML for display
  price_html?: string;
}

export interface WCProductVariation {
  id: number;
  date_created: string;
  date_modified: string;
  description: string;
  permalink: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  status: "publish" | "private" | "draft" | "pending";
  purchasable: boolean;
  virtual: boolean;
  downloadable: boolean;
  tax_status: "taxable" | "shipping" | "none";
  tax_class: string;
  manage_stock: boolean;
  stock_quantity: number | null;
  stock_status: "instock" | "outofstock" | "onbackorder";
  backorders: "no" | "notify" | "yes";
  backorders_allowed: boolean;
  backordered: boolean;
  weight: string;
  dimensions: WCDimensions;
  shipping_class: string;
  shipping_class_id: number;
  image: WCImage;
  attributes: { id: number; name: string; option: string }[];
  menu_order: number;
  meta_data: WCMeta[];
}

// ============================================
// Category Types (REST API)
// ============================================

export interface WCProductCategory {
  id: number;
  name: string;
  slug: string;
  parent: number;
  description: string;
  display: "default" | "products" | "subcategories" | "both";
  image: WCImage | null;
  menu_order: number;
  count: number;
}

// ============================================
// Store API Types (Cart, Checkout)
// ============================================

export interface StoreAPICartItemImage {
  id: number;
  src: string;
  thumbnail: string;
  srcset: string;
  sizes: string;
  name: string;
  alt: string;
}

export interface StoreAPIPrices {
  price: string;
  regular_price: string;
  sale_price: string;
  price_range: null | { min_amount: string; max_amount: string };
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_decimal_separator: string;
  currency_thousand_separator: string;
  currency_prefix: string;
  currency_suffix: string;
}

export interface StoreAPICartItem {
  key: string;
  id: number;
  quantity: number;
  quantity_limits: {
    minimum: number;
    maximum: number;
    multiple_of: number;
    editable: boolean;
  };
  name: string;
  short_description: string;
  description: string;
  sku: string;
  low_stock_remaining: number | null;
  backorders_allowed: boolean;
  show_backorder_badge: boolean;
  sold_individually: boolean;
  permalink: string;
  images: StoreAPICartItemImage[];
  variation: { attribute: string; value: string }[];
  item_data: { name: string; value: string; display: string }[];
  prices: StoreAPIPrices;
  totals: {
    line_subtotal: string;
    line_subtotal_tax: string;
    line_total: string;
    line_total_tax: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
    currency_decimal_separator: string;
    currency_thousand_separator: string;
    currency_prefix: string;
    currency_suffix: string;
  };
  catalog_visibility: "visible" | "catalog" | "search" | "hidden";
  extensions: Record<string, unknown>;
}

export interface StoreAPICartTotals {
  total_items: string;
  total_items_tax: string;
  total_fees: string;
  total_fees_tax: string;
  total_discount: string;
  total_discount_tax: string;
  total_shipping: string;
  total_shipping_tax: string;
  total_price: string;
  total_tax: string;
  tax_lines: {
    name: string;
    price: string;
    rate: string;
  }[];
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_decimal_separator: string;
  currency_thousand_separator: string;
  currency_prefix: string;
  currency_suffix: string;
}

export interface StoreAPIShippingRate {
  rate_id: string;
  name: string;
  description: string;
  delivery_time: string;
  price: string;
  taxes: string;
  instance_id: number;
  method_id: string;
  meta_data: { key: string; value: string }[];
  selected: boolean;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_decimal_separator: string;
  currency_thousand_separator: string;
  currency_prefix: string;
  currency_suffix: string;
}

export interface StoreAPIShippingPackage {
  package_id: number;
  name: string;
  destination: {
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
  };
  items: {
    key: string;
    name: string;
    quantity: number;
  }[];
  shipping_rates: StoreAPIShippingRate[];
}

export interface StoreAPICoupon {
  code: string;
  discount_type: string;
  totals: {
    total_discount: string;
    total_discount_tax: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
    currency_decimal_separator: string;
    currency_thousand_separator: string;
    currency_prefix: string;
    currency_suffix: string;
  };
}

export interface StoreAPICart {
  coupons: StoreAPICoupon[];
  shipping_rates: StoreAPIShippingPackage[];
  shipping_address: StoreAPIAddress;
  billing_address: StoreAPIAddress;
  items: StoreAPICartItem[];
  items_count: number;
  items_weight: number;
  cross_sells: StoreAPICartItem[];
  needs_payment: boolean;
  needs_shipping: boolean;
  has_calculated_shipping: boolean;
  fees: {
    id: string;
    name: string;
    totals: {
      total: string;
      total_tax: string;
      currency_code: string;
      currency_symbol: string;
      currency_minor_unit: number;
      currency_decimal_separator: string;
      currency_thousand_separator: string;
      currency_prefix: string;
      currency_suffix: string;
    };
  }[];
  totals: StoreAPICartTotals;
  errors: {
    code: string;
    message: string;
  }[];
  payment_methods: string[];
  payment_requirements: string[];
  extensions: Record<string, unknown>;
}

export interface StoreAPIAddress {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email?: string;
  phone?: string;
}

// ============================================
// Checkout Types (Store API)
// ============================================

export interface StoreAPIPaymentMethod {
  id: string;
  title: string;
  description: string;
  supports: string[];
}

export interface StoreAPICheckoutOrderData {
  billing_address: StoreAPIAddress;
  shipping_address: StoreAPIAddress;
  payment_method: string;
  payment_data?: { key: string; value: string }[];
  customer_note?: string;
  create_account?: boolean;
}

export interface StoreAPIOrder {
  id: number;
  status: string;
  order_key: string;
  order_number: string;
  customer_id: number;
  billing_address: StoreAPIAddress;
  shipping_address: StoreAPIAddress;
  payment_method: string;
  payment_result: {
    payment_status: string;
    payment_details: { key: string; value: string }[];
    redirect_url: string;
  };
  totals: StoreAPICartTotals;
}

// ============================================
// API Request/Response Types
// ============================================

export interface WCProductsParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: "asc" | "desc";
  orderby?:
    | "date"
    | "id"
    | "include"
    | "title"
    | "slug"
    | "price"
    | "popularity"
    | "rating";
  slug?: string;
  category?: string;
  tag?: string;
  status?: "draft" | "pending" | "private" | "publish" | "any";
  featured?: boolean;
  on_sale?: boolean;
  min_price?: string;
  max_price?: string;
  stock_status?: "instock" | "outofstock" | "onbackorder";
  include?: number[];
  exclude?: number[];
}

export interface WCCategoriesParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: "asc" | "desc";
  orderby?: "id" | "include" | "name" | "slug" | "term_group" | "description" | "count";
  hide_empty?: boolean;
  parent?: number;
  include?: number[];
  exclude?: number[];
}

export interface WCPaginatedResponse<T> {
  data: T[];
  total: number;
  totalPages: number;
}

export interface WCAPIError {
  code: string;
  message: string;
  data?: {
    status: number;
    params?: Record<string, string>;
  };
}
