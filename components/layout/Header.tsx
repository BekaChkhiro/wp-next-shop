"use client";

import Link from "next/link";
import { useUIStore } from "@/store/ui-store";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils/cn";

export function Header() {
  const { openCartDrawer, openMobileMenu, openSearch } = useUIStore();
  const itemCount = useCartStore((state) => state.cart?.items_count ?? 0);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/95 backdrop-blur-lg shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
        {/* Mobile menu button */}
        <button
          onClick={openMobileMenu}
          className="rounded-xl p-2.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all lg:hidden"
          aria-label="მენიუ"
        >
          <MenuIcon className="h-6 w-6" />
        </button>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-xl font-bold tracking-tight text-gray-900 group-hover:text-[#E93A41] transition-colors">
            WinWin
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex lg:items-center lg:gap-1">
          <Link
            href="/products"
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all"
          >
            პროდუქცია
          </Link>
          <Link
            href="/category/new"
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all"
          >
            სიახლეები
          </Link>
          <Link
            href="/category/sale"
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#E93A41] hover:bg-red-50 transition-all"
          >
            ფასდაკლება
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {/* Search */}
          <button
            onClick={openSearch}
            className="rounded-xl p-2.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all"
            aria-label="ძიება"
          >
            <SearchIcon className="h-5 w-5" />
          </button>

          {/* Cart */}
          <button
            onClick={openCartDrawer}
            className="relative rounded-xl p-2.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all"
            aria-label={`კალათა (${itemCount} ნივთი)`}
          >
            <CartIcon className="h-5 w-5" />
            {itemCount > 0 && (
              <span
                className={cn(
                  "absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center",
                  "rounded-full bg-[#E93A41] text-[10px] font-bold text-white shadow-sm",
                  "animate-in zoom-in-50 duration-200"
                )}
              >
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
      />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
      />
    </svg>
  );
}

function CartIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
      />
    </svg>
  );
}
