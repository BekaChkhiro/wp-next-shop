"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart-store";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { SearchModal } from "@/components/layout/SearchModal";

export function Providers({ children }: { children: React.ReactNode }) {
  const fetchCart = useCartStore((state) => state.fetchCart);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  return (
    <>
      {children}
      <CartDrawer />
      <MobileMenu />
      <SearchModal />
    </>
  );
}
