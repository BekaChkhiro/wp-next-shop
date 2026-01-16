/**
 * WooCommerce REST API Client
 *
 * WARNING: This client uses consumer key/secret and should ONLY be used server-side!
 * Never import this file in client components.
 *
 * Use "server-only" import to ensure this is never bundled for the client.
 */

import "server-only";

import type {
  WCProduct,
  WCProductVariation,
  WCProductCategory,
  WCProductsParams,
  WCCategoriesParams,
  WCPaginatedResponse,
  WCAPIError,
} from "@/types/woocommerce";
import { getRestApiUrl, getRestApiCredentials, revalidationTimes } from "./config";

// ============================================
// Error Handling
// ============================================

export class WooCommerceRestError extends Error {
  code: string;
  status?: number;

  constructor(error: WCAPIError) {
    super(error.message);
    this.name = "WooCommerceRestError";
    this.code = error.code;
    this.status = error.data?.status;
  }
}

// ============================================
// REST API Request Helper
// ============================================

async function restApiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  revalidate?: number
): Promise<T> {
  const credentials = getRestApiCredentials();

  if (!credentials) {
    throw new Error(
      "WooCommerce REST API credentials not configured. Set WC_CONSUMER_KEY and WC_CONSUMER_SECRET."
    );
  }

  const baseUrl = getRestApiUrl();

  // Build URL with query string authentication (required for HTTP, works for HTTPS too)
  const urlObj = new URL(`${baseUrl}${endpoint}`);
  urlObj.searchParams.set("consumer_key", credentials.key);
  urlObj.searchParams.set("consumer_secret", credentials.secret);

  const response = await fetch(urlObj.toString(), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    next: revalidate !== undefined ? { revalidate } : undefined,
  });

  if (!response.ok) {
    const error: WCAPIError = await response.json().catch(() => ({
      code: "unknown_error",
      message: `HTTP error! status: ${response.status}`,
    }));
    throw new WooCommerceRestError(error);
  }

  return response.json();
}

// ============================================
// Pagination Helper
// ============================================

async function restApiFetchPaginated<T>(
  endpoint: string,
  revalidate?: number
): Promise<WCPaginatedResponse<T>> {
  const credentials = getRestApiCredentials();

  if (!credentials) {
    throw new Error(
      "WooCommerce REST API credentials not configured. Set WC_CONSUMER_KEY and WC_CONSUMER_SECRET."
    );
  }

  const baseUrl = getRestApiUrl();

  // Build URL with query string authentication (required for HTTP, works for HTTPS too)
  const urlObj = new URL(`${baseUrl}${endpoint}`);
  urlObj.searchParams.set("consumer_key", credentials.key);
  urlObj.searchParams.set("consumer_secret", credentials.secret);

  const response = await fetch(urlObj.toString(), {
    headers: {
      "Content-Type": "application/json",
    },
    next: revalidate !== undefined ? { revalidate } : undefined,
  });

  if (!response.ok) {
    const error: WCAPIError = await response.json().catch(() => ({
      code: "unknown_error",
      message: `HTTP error! status: ${response.status}`,
    }));
    throw new WooCommerceRestError(error);
  }

  const data: T[] = await response.json();
  const total = parseInt(response.headers.get("X-WP-Total") || "0", 10);
  const totalPages = parseInt(response.headers.get("X-WP-TotalPages") || "0", 10);

  return { data, total, totalPages };
}

// ============================================
// Products
// ============================================

/**
 * Get products with optional filters
 */
export async function getProducts(
  params?: WCProductsParams
): Promise<WCPaginatedResponse<WCProduct>> {
  const searchParams = new URLSearchParams();

  // Default params
  searchParams.set("status", "publish");

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          searchParams.set(key, value.join(","));
        } else {
          searchParams.set(key, String(value));
        }
      }
    });
  }

  const query = searchParams.toString();
  return restApiFetchPaginated<WCProduct>(
    `/products?${query}`,
    revalidationTimes.products
  );
}

/**
 * Get single product by slug
 */
export async function getProductBySlug(slug: string): Promise<WCProduct | null> {
  const { data } = await getProducts({ slug, per_page: 1 });
  return data[0] || null;
}

/**
 * Get single product by ID
 */
export async function getProductById(id: number): Promise<WCProduct> {
  return restApiFetch<WCProduct>(`/products/${id}`, {}, revalidationTimes.product);
}

/**
 * Get product variations
 */
export async function getProductVariations(
  productId: number
): Promise<WCProductVariation[]> {
  return restApiFetch<WCProductVariation[]>(
    `/products/${productId}/variations?per_page=100`,
    {},
    revalidationTimes.product
  );
}

/**
 * Search products
 */
export async function searchProducts(
  query: string,
  params?: Omit<WCProductsParams, "search">
): Promise<WCPaginatedResponse<WCProduct>> {
  return getProducts({ ...params, search: query });
}

/**
 * Get featured products
 */
export async function getFeaturedProducts(
  limit: number = 8
): Promise<WCProduct[]> {
  const { data } = await getProducts({ featured: true, per_page: limit });
  return data;
}

/**
 * Get products on sale
 */
export async function getOnSaleProducts(
  limit: number = 8
): Promise<WCProduct[]> {
  const { data } = await getProducts({ on_sale: true, per_page: limit });
  return data;
}

/**
 * Get related products (by category)
 */
export async function getRelatedProducts(
  product: WCProduct,
  limit: number = 4
): Promise<WCProduct[]> {
  if (product.categories.length === 0) {
    return [];
  }

  const categoryId = product.categories[0].id;
  const { data } = await getProducts({
    category: String(categoryId),
    per_page: limit + 1, // Get one extra to exclude current product
    exclude: [product.id],
  });

  return data.slice(0, limit);
}

// ============================================
// Categories
// ============================================

/**
 * Get categories with optional filters
 */
export async function getCategories(
  params?: WCCategoriesParams
): Promise<WCPaginatedResponse<WCProductCategory>> {
  const searchParams = new URLSearchParams();

  // Default params
  searchParams.set("hide_empty", "true");

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          searchParams.set(key, value.join(","));
        } else {
          searchParams.set(key, String(value));
        }
      }
    });
  }

  const query = searchParams.toString();
  return restApiFetchPaginated<WCProductCategory>(
    `/products/categories?${query}`,
    revalidationTimes.categories
  );
}

/**
 * Get single category by slug
 */
export async function getCategoryBySlug(
  slug: string
): Promise<WCProductCategory | null> {
  const searchParams = new URLSearchParams();
  searchParams.set("slug", slug);

  const { data } = await restApiFetchPaginated<WCProductCategory>(
    `/products/categories?${searchParams.toString()}`,
    revalidationTimes.categories
  );

  return data[0] || null;
}

/**
 * Get single category by ID
 */
export async function getCategoryById(id: number): Promise<WCProductCategory> {
  return restApiFetch<WCProductCategory>(
    `/products/categories/${id}`,
    {},
    revalidationTimes.categories
  );
}

/**
 * Get top-level categories (parent = 0)
 */
export async function getTopCategories(): Promise<WCProductCategory[]> {
  const { data } = await getCategories({ parent: 0, per_page: 100 });
  return data;
}

/**
 * Get subcategories of a parent category
 */
export async function getSubcategories(
  parentId: number
): Promise<WCProductCategory[]> {
  const { data } = await getCategories({ parent: parentId, per_page: 100 });
  return data;
}

// ============================================
// Product Attributes
// ============================================

export interface WCProductAttribute {
  id: number;
  name: string;
  slug: string;
  type: string;
  order_by: string;
  has_archives: boolean;
}

/**
 * Get product attributes
 */
export async function getProductAttributes(): Promise<WCProductAttribute[]> {
  return restApiFetch<WCProductAttribute[]>("/products/attributes", {}, 300);
}

/**
 * Get attribute terms
 */
export async function getAttributeTerms(
  attributeId: number
): Promise<{ id: number; name: string; slug: string }[]> {
  return restApiFetch<{ id: number; name: string; slug: string }[]>(
    `/products/attributes/${attributeId}/terms?per_page=100`,
    {},
    300
  );
}
