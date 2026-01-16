export const SITE_NAME = "WinWin Shop";

export const REVALIDATE_TIME = {
  PRODUCTS: 300, // 5 minutes
  CATEGORIES: 3600, // 1 hour
  HOME: 3600, // 1 hour
} as const;

export const PAGINATION = {
  DEFAULT_PER_PAGE: 12,
  MAX_PER_PAGE: 100,
} as const;

export const CART_TOKEN_KEY = "wc_cart_token";
