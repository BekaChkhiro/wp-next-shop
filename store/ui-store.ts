/**
 * UI Store - Zustand
 *
 * Manages UI state: modals, drawers, menus.
 */

import { create } from "zustand";

// ============================================
// Types
// ============================================

interface UIState {
  // Cart Drawer
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;

  // Mobile Menu
  isMobileMenuOpen: boolean;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;

  // Search Modal
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;

  // Generic Modal
  activeModal: string | null;
  openModal: (modalId: string) => void;
  closeModal: () => void;

  // Close all overlays
  closeAll: () => void;
}

// ============================================
// Store
// ============================================

export const useUIStore = create<UIState>()((set) => ({
  // Cart Drawer
  isCartDrawerOpen: false,
  openCartDrawer: () =>
    set({
      isCartDrawerOpen: true,
      isMobileMenuOpen: false,
      isSearchOpen: false,
    }),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),
  toggleCartDrawer: () =>
    set((state) => ({
      isCartDrawerOpen: !state.isCartDrawerOpen,
      isMobileMenuOpen: false,
      isSearchOpen: false,
    })),

  // Mobile Menu
  isMobileMenuOpen: false,
  openMobileMenu: () =>
    set({
      isMobileMenuOpen: true,
      isCartDrawerOpen: false,
      isSearchOpen: false,
    }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  toggleMobileMenu: () =>
    set((state) => ({
      isMobileMenuOpen: !state.isMobileMenuOpen,
      isCartDrawerOpen: false,
      isSearchOpen: false,
    })),

  // Search Modal
  isSearchOpen: false,
  openSearch: () =>
    set({
      isSearchOpen: true,
      isCartDrawerOpen: false,
      isMobileMenuOpen: false,
    }),
  closeSearch: () => set({ isSearchOpen: false }),
  toggleSearch: () =>
    set((state) => ({
      isSearchOpen: !state.isSearchOpen,
      isCartDrawerOpen: false,
      isMobileMenuOpen: false,
    })),

  // Generic Modal
  activeModal: null,
  openModal: (modalId) =>
    set({
      activeModal: modalId,
      isCartDrawerOpen: false,
      isMobileMenuOpen: false,
      isSearchOpen: false,
    }),
  closeModal: () => set({ activeModal: null }),

  // Close all overlays
  closeAll: () =>
    set({
      isCartDrawerOpen: false,
      isMobileMenuOpen: false,
      isSearchOpen: false,
      activeModal: null,
    }),
}));

// ============================================
// Selectors
// ============================================

export const selectIsCartDrawerOpen = (state: UIState) => state.isCartDrawerOpen;
export const selectIsMobileMenuOpen = (state: UIState) => state.isMobileMenuOpen;
export const selectIsSearchOpen = (state: UIState) => state.isSearchOpen;
export const selectActiveModal = (state: UIState) => state.activeModal;
export const selectHasAnyOverlayOpen = (state: UIState) =>
  state.isCartDrawerOpen ||
  state.isMobileMenuOpen ||
  state.isSearchOpen ||
  state.activeModal !== null;
