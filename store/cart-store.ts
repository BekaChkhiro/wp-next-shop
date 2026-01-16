/**
 * Cart Store - Zustand
 *
 * Manages cart state and syncs with WooCommerce Store API.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { StoreAPICart, StoreAPICartItem } from "@/types/woocommerce";
import * as storeApi from "@/lib/woocommerce/store-api";

// ============================================
// Types
// ============================================

interface CartState {
  // State
  cart: StoreAPICart | null;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;

  // Actions
  fetchCart: () => Promise<void>;
  addItem: (
    productId: number,
    quantity?: number,
    variation?: { attribute: string; value: string }[]
  ) => Promise<void>;
  updateItemQuantity: (key: string, quantity: number) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: (code: string) => Promise<void>;
  clearError: () => void;

  // Computed helpers
  getItemCount: () => number;
  getSubtotal: () => string;
  getTotal: () => string;
  getItem: (key: string) => StoreAPICartItem | undefined;
}

// ============================================
// Store
// ============================================

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      // Initial state
      cart: null,
      isLoading: false,
      isUpdating: false,
      error: null,

      // Fetch cart from API
      fetchCart: async () => {
        set({ isLoading: true, error: null });
        try {
          const cart = await storeApi.getCart();
          set({ cart, isLoading: false });
        } catch (error) {
          const message =
            error instanceof storeApi.WooCommerceError
              ? error.message
              : "კალათის ჩატვირთვა ვერ მოხერხდა";
          set({ error: message, isLoading: false });
        }
      },

      // Add item to cart
      addItem: async (productId, quantity = 1, variation) => {
        set({ isUpdating: true, error: null });
        try {
          const cart = await storeApi.addToCart(productId, quantity, variation);
          set({ cart, isUpdating: false });
        } catch (error) {
          const message =
            error instanceof storeApi.WooCommerceError
              ? error.message
              : "პროდუქტის დამატება ვერ მოხერხდა";
          set({ error: message, isUpdating: false });
          throw error;
        }
      },

      // Update item quantity
      updateItemQuantity: async (key, quantity) => {
        set({ isUpdating: true, error: null });
        try {
          const cart = await storeApi.updateCartItem(key, quantity);
          set({ cart, isUpdating: false });
        } catch (error) {
          const message =
            error instanceof storeApi.WooCommerceError
              ? error.message
              : "რაოდენობის განახლება ვერ მოხერხდა";
          set({ error: message, isUpdating: false });
          throw error;
        }
      },

      // Remove item from cart
      removeItem: async (key) => {
        set({ isUpdating: true, error: null });
        try {
          const cart = await storeApi.removeFromCart(key);
          set({ cart, isUpdating: false });
        } catch (error) {
          const message =
            error instanceof storeApi.WooCommerceError
              ? error.message
              : "პროდუქტის წაშლა ვერ მოხერხდა";
          set({ error: message, isUpdating: false });
          throw error;
        }
      },

      // Clear entire cart
      clearCart: async () => {
        set({ isUpdating: true, error: null });
        try {
          const cart = await storeApi.clearCart();
          set({ cart, isUpdating: false });
        } catch (error) {
          const message =
            error instanceof storeApi.WooCommerceError
              ? error.message
              : "კალათის გასუფთავება ვერ მოხერხდა";
          set({ error: message, isUpdating: false });
          throw error;
        }
      },

      // Apply coupon
      applyCoupon: async (code) => {
        set({ isUpdating: true, error: null });
        try {
          const cart = await storeApi.applyCoupon(code);
          set({ cart, isUpdating: false });
        } catch (error) {
          const message =
            error instanceof storeApi.WooCommerceError
              ? error.message
              : "კუპონის გამოყენება ვერ მოხერხდა";
          set({ error: message, isUpdating: false });
          throw error;
        }
      },

      // Remove coupon
      removeCoupon: async (code) => {
        set({ isUpdating: true, error: null });
        try {
          const cart = await storeApi.removeCoupon(code);
          set({ cart, isUpdating: false });
        } catch (error) {
          const message =
            error instanceof storeApi.WooCommerceError
              ? error.message
              : "კუპონის წაშლა ვერ მოხერხდა";
          set({ error: message, isUpdating: false });
          throw error;
        }
      },

      // Clear error
      clearError: () => set({ error: null }),

      // Get total item count
      getItemCount: () => {
        const { cart } = get();
        return cart?.items_count ?? 0;
      },

      // Get subtotal
      getSubtotal: () => {
        const { cart } = get();
        if (!cart) return "0";
        return cart.totals.total_items;
      },

      // Get total
      getTotal: () => {
        const { cart } = get();
        if (!cart) return "0";
        return cart.totals.total_price;
      },

      // Get specific item by key
      getItem: (key) => {
        const { cart } = get();
        return cart?.items.find((item) => item.key === key);
      },
    }),
    {
      name: "winwin-cart",
      // Only persist minimal data, fetch fresh cart on hydration
      partialize: () => ({}),
    }
  )
);

// ============================================
// Selectors (for optimized re-renders)
// ============================================

export const selectCart = (state: CartState) => state.cart;
export const selectCartItems = (state: CartState) => state.cart?.items ?? [];
export const selectCartItemCount = (state: CartState) =>
  state.cart?.items_count ?? 0;
export const selectCartTotals = (state: CartState) => state.cart?.totals;
export const selectCartCoupons = (state: CartState) =>
  state.cart?.coupons ?? [];
export const selectCartShippingRates = (state: CartState) =>
  state.cart?.shipping_rates ?? [];
export const selectIsCartLoading = (state: CartState) => state.isLoading;
export const selectIsCartUpdating = (state: CartState) => state.isUpdating;
export const selectCartError = (state: CartState) => state.error;
