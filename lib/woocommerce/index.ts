/**
 * WooCommerce API Module
 *
 * This module exports both Store API (frontend-safe) and REST API (server-only) clients.
 *
 * Usage:
 * - Use Store API functions for cart, checkout, and public product data
 * - Use REST API functions for server-side data fetching with authentication
 *
 * Store API (safe for frontend):
 * - getCart, addToCart, updateCartItem, removeFromCart, clearCart
 * - applyCoupon, removeCoupon
 * - updateShippingAddress, updateBillingAddress, selectShippingRate
 * - getPaymentMethods, placeOrder
 * - getStoreProducts, getStoreProduct
 *
 * REST API (server-only):
 * - getProducts, getProductBySlug, getProductById, getProductVariations
 * - searchProducts, getFeaturedProducts, getOnSaleProducts, getRelatedProducts
 * - getCategories, getCategoryBySlug, getCategoryById
 * - getTopCategories, getSubcategories
 * - getProductAttributes, getAttributeTerms
 */

// Config
export {
  getWordPressUrl,
  getStoreApiUrl,
  getRestApiUrl,
  CART_TOKEN_KEY,
  CART_NONCE_KEY,
  revalidationTimes,
} from "./config";

// Store API (Frontend-safe)
export {
  // Cart token management
  getCartToken,
  setCartToken,
  clearCartToken,
  // Cart operations
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
  updateShippingAddress,
  updateBillingAddress,
  selectShippingRate,
  // Checkout
  getPaymentMethods,
  placeOrder,
  // Products (Store API version)
  getStoreProducts,
  getStoreProduct,
  // Error class
  WooCommerceError,
} from "./store-api";

export type { StoreAPIProduct } from "./store-api";
