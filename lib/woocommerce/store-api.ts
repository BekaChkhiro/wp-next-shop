/**
 * WooCommerce Store API Client
 *
 * This client is safe to use on the frontend.
 * It handles cart operations, checkout, and public product data.
 *
 * Store API Docs: https://github.com/woocommerce/woocommerce/blob/trunk/plugins/woocommerce/src/StoreApi/docs/
 */

import type {
  StoreAPICart,
  StoreAPICartItem,
  StoreAPIAddress,
  StoreAPICheckoutOrderData,
  StoreAPIOrder,
  StoreAPIPaymentMethod,
  WCAPIError,
} from "@/types/woocommerce";
import {
  getStoreApiUrl,
  getStoreApiHeaders,
  CART_TOKEN_KEY,
} from "./config";

// ============================================
// Cart Token Management
// ============================================

export function getCartToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CART_TOKEN_KEY);
}

export function setCartToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_TOKEN_KEY, token);
}

export function clearCartToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_TOKEN_KEY);
}

// ============================================
// Error Handling
// ============================================

export class WooCommerceError extends Error {
  code: string;
  status?: number;

  constructor(error: WCAPIError) {
    super(error.message);
    this.name = "WooCommerceError";
    this.code = error.code;
    this.status = error.data?.status;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  // Save cart token from response headers
  const cartToken = response.headers.get("Cart-Token");
  if (cartToken) {
    setCartToken(cartToken);
  }

  if (!response.ok) {
    const error: WCAPIError = await response.json().catch(() => ({
      code: "unknown_error",
      message: `HTTP error! status: ${response.status}`,
    }));
    throw new WooCommerceError(error);
  }

  return response.json();
}

// ============================================
// Store API Request Helper
// ============================================

async function storeApiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${getStoreApiUrl()}${endpoint}`;
  const cartToken = getCartToken();

  const response = await fetch(url, {
    ...options,
    headers: {
      ...getStoreApiHeaders(cartToken || undefined),
      ...options.headers,
    },
  });

  return handleResponse<T>(response);
}

// ============================================
// Cart API Proxy Helper (uses /api/cart to avoid CORS)
// ============================================

async function cartApiFetch<T>(
  method: "GET" | "POST" | "DELETE",
  action?: string,
  data?: Record<string, unknown>
): Promise<T> {
  const cartToken = getCartToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (cartToken) {
    headers["Cart-Token"] = cartToken;
  }

  const options: RequestInit = {
    method,
    headers,
  };

  if (method === "POST" && data) {
    options.body = JSON.stringify({ action, ...data });
  }

  const response = await fetch("/api/cart", options);

  // Save cart token from response
  const newCartToken = response.headers.get("Cart-Token");
  if (newCartToken) {
    setCartToken(newCartToken);
  }

  if (!response.ok) {
    const error: WCAPIError = await response.json().catch(() => ({
      code: "unknown_error",
      message: `HTTP error! status: ${response.status}`,
    }));
    throw new WooCommerceError(error);
  }

  return response.json();
}

// ============================================
// Cart Operations (via proxy to avoid CORS)
// ============================================

/**
 * Get current cart
 */
export async function getCart(): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("GET");
}

/**
 * Add item to cart
 */
export async function addToCart(
  productId: number,
  quantity: number = 1,
  variation?: { attribute: string; value: string }[]
): Promise<StoreAPICart> {
  const data: Record<string, unknown> = {
    id: productId,
    quantity,
  };

  if (variation && variation.length > 0) {
    data.variation = variation;
  }

  return cartApiFetch<StoreAPICart>("POST", "add-item", data);
}

/**
 * Update cart item quantity
 */
export async function updateCartItem(
  key: string,
  quantity: number
): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("POST", "update-item", { key, quantity });
}

/**
 * Remove item from cart
 */
export async function removeFromCart(key: string): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("POST", "remove-item", { key });
}

/**
 * Clear all items from cart
 */
export async function clearCart(): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("DELETE");
}

/**
 * Apply coupon to cart
 */
export async function applyCoupon(code: string): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("POST", "apply-coupon", { code });
}

/**
 * Remove coupon from cart
 */
export async function removeCoupon(code: string): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("POST", "remove-coupon", { code });
}

/**
 * Update shipping address
 */
export async function updateShippingAddress(
  address: Partial<StoreAPIAddress>
): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("POST", "update-customer", {
    shipping_address: address,
  });
}

/**
 * Update billing address
 */
export async function updateBillingAddress(
  address: Partial<StoreAPIAddress>
): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("POST", "update-customer", {
    billing_address: address,
  });
}

/**
 * Select shipping rate
 */
export async function selectShippingRate(
  rateId: string,
  packageId: number = 0
): Promise<StoreAPICart> {
  return cartApiFetch<StoreAPICart>("POST", "select-shipping-rate", {
    rate_id: rateId,
    package_id: packageId,
  });
}

// ============================================
// Payment Methods
// ============================================

/**
 * Known payment method details (for headless setup)
 * WooCommerce Store API doesn't expose payment gateway details publicly,
 * so we map known payment method IDs to their display info.
 */
const PAYMENT_METHOD_DETAILS: Record<string, { title: string; description: string }> = {
  cod: {
    title: "ადგილზე გადახდა",
    description: "გადაიხადეთ მიწოდებისას ნაღდი ანგარიშსწორებით.",
  },
  bacs: {
    title: "პირდაპირი ბანკის გადარიცხვა",
    description: "გადაიხადეთ პირდაპირი გადარიცხვით ჩვენს საბანკო ანგარიშზე.",
  },
  cheque: {
    title: "ჩეკით გადახდა",
    description: "გადაიხადეთ ჩეკით.",
  },
  paypal: {
    title: "PayPal",
    description: "გადაიხადეთ PayPal-ით.",
  },
  stripe: {
    title: "საბანკო ბარათი",
    description: "გადაიხადეთ Visa, Mastercard ან სხვა საბანკო ბარათით.",
  },
  bog: {
    title: "საქართველოს ბანკი",
    description: "გადაიხადეთ საქართველოს ბანკის ბარათით.",
  },
  tbc: {
    title: "თიბისი ბანკი",
    description: "გადაიხადეთ თიბისი ბანკის ბარათით.",
  },
};

/**
 * Get available payment methods from cart
 * Cart response includes payment_methods array with available method IDs
 */
export async function getPaymentMethods(): Promise<StoreAPIPaymentMethod[]> {
  const cart = await getCart();
  const methodIds = (cart as StoreAPICart & { payment_methods?: string[] }).payment_methods || [];

  return methodIds.map((id) => {
    const details = PAYMENT_METHOD_DETAILS[id] || {
      title: id.charAt(0).toUpperCase() + id.slice(1),
      description: "",
    };
    return {
      id,
      title: details.title,
      description: details.description,
      supports: ["products"],
    };
  });
}

/**
 * Place order (checkout) via proxy to avoid CORS
 */
export async function placeOrder(
  orderData: StoreAPICheckoutOrderData
): Promise<StoreAPIOrder> {
  const cartToken = getCartToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (cartToken) {
    headers["Cart-Token"] = cartToken;
  }

  const response = await fetch("/api/checkout", {
    method: "POST",
    headers,
    body: JSON.stringify(orderData),
  });

  // Save cart token from response
  const newCartToken = response.headers.get("Cart-Token");
  if (newCartToken) {
    setCartToken(newCartToken);
  }

  if (!response.ok) {
    const error: WCAPIError = await response.json().catch(() => ({
      code: "unknown_error",
      message: `HTTP error! status: ${response.status}`,
    }));
    throw new WooCommerceError(error);
  }

  const result: StoreAPIOrder = await response.json();

  // Clear cart token after successful order
  clearCartToken();

  return result;
}

// ============================================
// Store API Product Operations
// ============================================

export interface StoreAPIProduct {
  id: number;
  name: string;
  slug: string;
  parent: number;
  type: string;
  variation: string;
  permalink: string;
  short_description: string;
  description: string;
  on_sale: boolean;
  sku: string;
  prices: {
    price: string;
    regular_price: string;
    sale_price: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
    currency_decimal_separator: string;
    currency_thousand_separator: string;
    currency_prefix: string;
    currency_suffix: string;
  };
  average_rating: string;
  review_count: number;
  images: {
    id: number;
    src: string;
    thumbnail: string;
    srcset: string;
    sizes: string;
    name: string;
    alt: string;
  }[];
  categories: {
    id: number;
    name: string;
    slug: string;
  }[];
  tags: {
    id: number;
    name: string;
    slug: string;
  }[];
  attributes: {
    id: number;
    name: string;
    taxonomy: string;
    has_variations: boolean;
    terms: {
      id: number;
      name: string;
      slug: string;
    }[];
  }[];
  variations: {
    id: number;
    attributes: {
      name: string;
      value: string;
    }[];
  }[];
  has_options: boolean;
  is_purchasable: boolean;
  is_in_stock: boolean;
  is_on_backorder: boolean;
  low_stock_remaining: number | null;
  sold_individually: boolean;
  add_to_cart: {
    text: string;
    description: string;
    url: string;
    minimum: number;
    maximum: number;
    multiple_of: number;
  };
}

/**
 * Get products from Store API (public, no auth needed)
 */
export async function getStoreProducts(params?: {
  page?: number;
  per_page?: number;
  search?: string;
  slug?: string;
  category?: string;
  tag?: string;
  orderby?: "date" | "title" | "price" | "popularity" | "rating";
  order?: "asc" | "desc";
}): Promise<StoreAPIProduct[]> {
  const searchParams = new URLSearchParams();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    });
  }

  const query = searchParams.toString();
  const endpoint = `/products${query ? `?${query}` : ""}`;

  return storeApiFetch<StoreAPIProduct[]>(endpoint);
}

/**
 * Get single product by ID from Store API
 */
export async function getStoreProduct(productId: number): Promise<StoreAPIProduct> {
  return storeApiFetch<StoreAPIProduct>(`/products/${productId}`);
}

// ============================================
// Server-side Store API Functions
// ============================================

/**
 * Server-side fetch for Store API with caching support
 */
async function serverStoreApiFetch<T>(
  endpoint: string,
  revalidate?: number
): Promise<{ data: T; total: number; totalPages: number }> {
  const baseUrl = getStoreApiUrl();
  const url = `${baseUrl}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    next: revalidate !== undefined ? { revalidate } : undefined,
  });

  // Check content-type before parsing
  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    // Try to get JSON error, fallback to text
    let errorMessage = `HTTP error! status: ${response.status}`;
    if (contentType.includes("application/json")) {
      const error: WCAPIError = await response.json().catch(() => ({
        code: "unknown_error",
        message: errorMessage,
      }));
      throw new WooCommerceError(error);
    } else {
      const text = await response.text();
      console.error("Non-JSON error response:", text.slice(0, 200));
      throw new WooCommerceError({
        code: "invalid_response",
        message: `Server returned non-JSON response: ${response.status}`,
      });
    }
  }

  // Verify response is JSON before parsing
  if (!contentType.includes("application/json")) {
    const text = await response.text();
    console.error("Expected JSON but got:", contentType, "Body:", text.slice(0, 200));
    throw new WooCommerceError({
      code: "invalid_content_type",
      message: `Expected JSON response, got: ${contentType}`,
    });
  }

  const data: T = await response.json();
  const total = parseInt(response.headers.get("X-WP-Total") || "0", 10);
  const totalPages = parseInt(response.headers.get("X-WP-TotalPages") || "0", 10);

  return { data, total, totalPages };
}

// ============================================
// Store API Product Functions (Server-side)
// ============================================

export interface StoreProductsParams {
  page?: number;
  per_page?: number;
  search?: string;
  slug?: string;
  category?: string;
  tag?: string;
  orderby?: "date" | "title" | "price" | "popularity" | "rating";
  order?: "asc" | "desc";
  on_sale?: boolean;
  min_price?: string;
  max_price?: string;
  stock_status?: "instock" | "outofstock" | "onbackorder";
}

export interface StoreProductsPaginatedResponse {
  data: StoreAPIProduct[];
  total: number;
  totalPages: number;
}

/**
 * Get products with pagination info (server-side)
 */
export async function getStoreProductsPaginated(
  params?: StoreProductsParams,
  revalidate: number = 60
): Promise<StoreProductsPaginatedResponse> {
  const searchParams = new URLSearchParams();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.set(key, String(value));
      }
    });
  }

  const query = searchParams.toString();
  const endpoint = `/products${query ? `?${query}` : ""}`;

  return serverStoreApiFetch<StoreAPIProduct[]>(endpoint, revalidate);
}

/**
 * Get products on sale
 */
export async function getStoreOnSaleProducts(
  limit: number = 8
): Promise<StoreAPIProduct[]> {
  const { data } = await getStoreProductsPaginated({ on_sale: true, per_page: limit });
  return data;
}

/**
 * Get single product by ID (server-side with caching)
 */
export async function getStoreProductById(
  productId: number,
  revalidate: number = 60
): Promise<StoreAPIProduct | null> {
  try {
    const baseUrl = getStoreApiUrl();
    const url = `${baseUrl}/products/${productId}`;

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error(`Failed to fetch product ${productId}:`, error);
    return null;
  }
}

/**
 * Get single product by slug
 * Note: Store API slug filter doesn't work well with non-ASCII characters,
 * so we use search as a fallback and filter results locally
 */
export async function getStoreProductBySlug(
  slug: string
): Promise<StoreAPIProduct | null> {
  // First try direct slug filter (works for ASCII slugs)
  const { data } = await getStoreProductsPaginated({ slug, per_page: 1 });
  if (data.length > 0) {
    return data[0];
  }

  // Fallback: Use search with words from the slug and filter locally
  // This is needed because Store API slug filter doesn't work with Georgian/non-ASCII slugs
  const decodedSlug = decodeURIComponent(slug);

  // Remove numbers and special chars from search (they break WooCommerce search)
  const searchTerms = decodedSlug
    .replace(/-/g, " ")
    .replace(/[0-9]/g, "")
    .trim()
    .slice(0, 50);

  const { data: searchResults } = await getStoreProductsPaginated({
    search: searchTerms,
    per_page: 50, // Increased to find the right product
  });

  // Find exact slug match from search results
  // API returns URL-encoded slugs, so decode both for comparison
  const product = searchResults.find((p) => {
    const productSlugDecoded = decodeURIComponent(p.slug);
    return productSlugDecoded === decodedSlug;
  });

  return product || null;
}

// ============================================
// Store API Category Types & Functions
// ============================================

export interface StoreAPICategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  parent: number;
  count: number;
  image: {
    id: number;
    src: string;
    thumbnail: string;
    srcset: string;
    sizes: string;
    name: string;
    alt: string;
  } | null;
}

/**
 * Get categories from Store API
 */
export async function getStoreCategories(params?: {
  page?: number;
  per_page?: number;
  parent?: number;
  search?: string;
}): Promise<{ data: StoreAPICategory[]; total: number; totalPages: number }> {
  const searchParams = new URLSearchParams();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.set(key, String(value));
      }
    });
  }

  const query = searchParams.toString();
  const endpoint = `/products/categories${query ? `?${query}` : ""}`;

  return serverStoreApiFetch<StoreAPICategory[]>(endpoint, 300);
}

/**
 * Get top-level categories (parent = 0)
 */
export async function getStoreTopCategories(): Promise<StoreAPICategory[]> {
  const { data } = await getStoreCategories({ parent: 0, per_page: 100 });
  return data;
}

/**
 * Get single category by slug
 * Note: Store API slug filter may not work with non-ASCII characters,
 * so we fetch all categories and filter locally as fallback
 */
export async function getStoreCategoryBySlug(
  slug: string
): Promise<StoreAPICategory | null> {
  // First try direct slug filter
  const searchParams = new URLSearchParams();
  searchParams.set("slug", slug);

  const { data } = await serverStoreApiFetch<StoreAPICategory[]>(
    `/products/categories?${searchParams.toString()}`,
    300
  );

  if (data.length > 0) {
    return data[0];
  }

  // Fallback: Fetch all categories and filter locally
  const { data: allCategories } = await getStoreCategories({ per_page: 100 });
  const decodedSlug = decodeURIComponent(slug);

  const category = allCategories.find((c) => {
    const categorySlug = decodeURIComponent(c.slug);
    return categorySlug === decodedSlug || categorySlug === slug;
  });

  return category || null;
}

/**
 * Get subcategories of a parent category
 */
export async function getStoreSubcategories(
  parentId: number
): Promise<StoreAPICategory[]> {
  const { data } = await getStoreCategories({ parent: parentId, per_page: 100 });
  return data;
}

// ============================================
// Product Mapper (Store API -> WCProduct format)
// ============================================

import type { WCProduct, WCProductCategory } from "@/types/woocommerce";

/**
 * Convert Store API price (minor units) to decimal string
 */
function convertPrice(price: string, minorUnit: number): string {
  const divisor = Math.pow(10, minorUnit);
  const numericPrice = parseInt(price, 10) / divisor;
  return numericPrice.toFixed(minorUnit);
}

/**
 * Map Store API product to WCProduct format (for component compatibility)
 */
export function mapStoreProductToWCProduct(product: StoreAPIProduct): WCProduct {
  const minorUnit = product.prices.currency_minor_unit;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    permalink: product.permalink,
    date_created: "",
    date_modified: "",
    type: product.type as WCProduct["type"],
    status: "publish",
    featured: false, // Store API doesn't expose this directly
    catalog_visibility: "visible",
    description: product.description,
    short_description: product.short_description,
    sku: product.sku,
    price: convertPrice(product.prices.price, minorUnit),
    regular_price: convertPrice(product.prices.regular_price, minorUnit),
    sale_price: product.prices.sale_price
      ? convertPrice(product.prices.sale_price, minorUnit)
      : "",
    on_sale: product.on_sale,
    purchasable: product.is_purchasable,
    total_sales: 0,
    virtual: false,
    downloadable: false,
    tax_status: "taxable",
    tax_class: "",
    manage_stock: false,
    stock_quantity: product.low_stock_remaining,
    stock_status: product.is_in_stock
      ? "instock"
      : product.is_on_backorder
        ? "onbackorder"
        : "outofstock",
    backorders: "no",
    backorders_allowed: false,
    backordered: product.is_on_backorder,
    weight: "",
    dimensions: { length: "", width: "", height: "" },
    shipping_class: "",
    shipping_class_id: 0,
    reviews_allowed: true,
    average_rating: product.average_rating,
    rating_count: product.review_count,
    parent_id: product.parent,
    categories: product.categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
    })),
    tags: product.tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
    })),
    images: product.images.map((img) => ({
      id: img.id,
      src: img.src,
      name: img.name,
      alt: img.alt,
    })),
    attributes: product.attributes.map((attr) => ({
      id: attr.id,
      name: attr.name,
      slug: attr.taxonomy || "",
      position: 0,
      visible: true,
      variation: attr.has_variations,
      options: attr.terms.map((term) => term.name),
    })),
    default_attributes: [],
    variations: product.variations.map((v) => v.id),
    grouped_products: [],
    menu_order: 0,
    meta_data: [],
  };
}

/**
 * Map Store API category to WCProductCategory format
 */
export function mapStoreCategoryToWCCategory(
  category: StoreAPICategory
): WCProductCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    parent: category.parent,
    description: category.description,
    display: "default",
    image: category.image
      ? {
          id: category.image.id,
          src: category.image.src,
          name: category.image.name,
          alt: category.image.alt,
        }
      : null,
    menu_order: 0,
    count: category.count,
  };
}
