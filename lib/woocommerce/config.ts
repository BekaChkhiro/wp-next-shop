/**
 * WooCommerce API Configuration
 */

import { getEnv } from "../env";

// API URLs
export function getWordPressUrl(): string {
  return getEnv().NEXT_PUBLIC_WORDPRESS_URL;
}

export function getStoreApiUrl(): string {
  return getEnv().NEXT_PUBLIC_STORE_API_URL;
}

export function getRestApiUrl(): string {
  const wpUrl = getWordPressUrl().replace(/\/+$/, ""); // Remove trailing slashes
  return `${wpUrl}/wp-json/wc/v3`;
}

// REST API Credentials (server-only)
export function getRestApiCredentials(): { key: string; secret: string } | null {
  const env = getEnv();
  if (!env.WC_CONSUMER_KEY || !env.WC_CONSUMER_SECRET) {
    return null;
  }
  return {
    key: env.WC_CONSUMER_KEY,
    secret: env.WC_CONSUMER_SECRET,
  };
}

// Cart Token Storage Keys
export const CART_TOKEN_KEY = "wc-cart-token";
export const CART_NONCE_KEY = "wc-cart-nonce";

// Default headers for Store API
export function getStoreApiHeaders(cartToken?: string): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (cartToken) {
    headers["Cart-Token"] = cartToken;
  }

  return headers;
}

// Default fetch options
export const defaultFetchOptions: RequestInit = {
  cache: "no-store",
};

// Revalidation times (in seconds)
export const revalidationTimes = {
  products: 60, // 1 minute
  categories: 300, // 5 minutes
  product: 60, // 1 minute
};
