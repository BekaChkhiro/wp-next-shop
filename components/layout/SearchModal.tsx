"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils/cn";
import type { WCProduct } from "@/types/woocommerce";

interface SearchResult {
  products: WCProduct[];
  total: number;
  query: string;
}

export function SearchModal() {
  const { isSearchOpen, closeSearch } = useUIStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isSearchOpen]);

  // Clear state when modal closes
  useEffect(() => {
    if (!isSearchOpen) {
      setQuery("");
      setResults(null);
      setError(null);
    }
  }, [isSearchOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) {
        closeSearch();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isSearchOpen, closeSearch]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isSearchOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSearchOpen]);

  // Debounced search
  const search = useCallback(async (searchQuery: string) => {
    if (searchQuery.trim().length < 2) {
      setResults(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(searchQuery)}&limit=8`
      );

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data: SearchResult = await response.json();
      setResults(data);
    } catch (err) {
      console.error("Search error:", err);
      setError("ძიება ვერ მოხერხდა. სცადეთ თავიდან.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle input change with debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      search(value);
    }, 300);
  };

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      search(query);
    }
  };

  // Handle link click
  const handleLinkClick = () => {
    closeSearch();
  };

  if (!isSearchOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="ძიება"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={closeSearch}
        aria-hidden="true"
      />

      {/* Search Container */}
      <div className="relative mt-16 sm:mt-24 mx-auto w-full max-w-2xl px-4">
        <div className="rounded-2xl bg-white shadow-2xl overflow-hidden animate-in slide-in-from-top-4 fade-in duration-300">
          {/* Search Input */}
          <form onSubmit={handleSubmit} className="relative">
            <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={handleInputChange}
              placeholder="რას ეძებთ?"
              className="w-full h-14 pl-14 pr-12 text-lg text-gray-900 placeholder-gray-400 bg-transparent border-none focus:outline-none focus:ring-0"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setResults(null);
                  inputRef.current?.focus();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
                aria-label="გასუფთავება"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            )}
          </form>

          {/* Results */}
          {(isLoading || results || error) && (
            <div className="border-t border-gray-100">
              {/* Loading */}
              {isLoading && (
                <div className="p-8 text-center">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-[#E93A41]" />
                  <p className="mt-3 text-sm text-gray-500">იძებნება...</p>
                </div>
              )}

              {/* Error */}
              {error && !isLoading && (
                <div className="p-8 text-center">
                  <p className="text-sm text-red-500">{error}</p>
                </div>
              )}

              {/* Results */}
              {results && !isLoading && !error && (
                <>
                  {results.products.length > 0 ? (
                    <div className="max-h-[60vh] overflow-y-auto">
                      <div className="p-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ნაპოვნია {results.total} პროდუქტი
                      </div>
                      <ul className="pb-2">
                        {results.products.map((product) => (
                          <li key={product.id}>
                            <Link
                              href={`/products/${product.id}`}
                              onClick={handleLinkClick}
                              className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 transition-colors"
                            >
                              {/* Product Image */}
                              <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                {product.images[0] ? (
                                  <Image
                                    src={product.images[0].src}
                                    alt={product.images[0].alt || product.name}
                                    fill
                                    className="object-cover"
                                    sizes="64px"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-gray-300">
                                    <ImageIcon className="h-6 w-6" />
                                  </div>
                                )}
                              </div>

                              {/* Product Info */}
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-gray-900 truncate">
                                  {product.name}
                                </h4>
                                <div className="mt-1 flex items-center gap-2">
                                  {product.on_sale && product.regular_price ? (
                                    <>
                                      <span className="text-sm font-semibold text-[#E93A41]">
                                        {product.price} ₾
                                      </span>
                                      <span className="text-xs text-gray-400 line-through">
                                        {product.regular_price} ₾
                                      </span>
                                    </>
                                  ) : (
                                    <span className="text-sm font-semibold text-gray-900">
                                      {product.price} ₾
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Arrow */}
                              <ArrowIcon className="h-4 w-4 text-gray-300" />
                            </Link>
                          </li>
                        ))}
                      </ul>

                      {/* View All Link */}
                      {results.total > results.products.length && (
                        <div className="border-t border-gray-100 p-3">
                          <Link
                            href={`/products?search=${encodeURIComponent(results.query)}`}
                            onClick={handleLinkClick}
                            className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium text-[#E93A41] hover:bg-red-50 transition-colors"
                          >
                            ყველა შედეგის ნახვა ({results.total})
                            <ArrowIcon className="h-4 w-4" />
                          </Link>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-sm text-gray-500">
                        პროდუქტი ვერ მოიძებნა
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        სცადეთ სხვა საძიებო სიტყვა
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Quick Links (when no search) */}
          {!query && !results && !isLoading && (
            <div className="border-t border-gray-100 p-4">
              <p className="mb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                სწრაფი ბმულები
              </p>
              <div className="flex flex-wrap gap-2">
                <QuickLink href="/products" onClick={handleLinkClick}>
                  ყველა პროდუქტი
                </QuickLink>
                <QuickLink href="/category/new" onClick={handleLinkClick}>
                  სიახლეები
                </QuickLink>
                <QuickLink href="/category/sale" onClick={handleLinkClick}>
                  ფასდაკლება
                </QuickLink>
              </div>
            </div>
          )}
        </div>

        {/* Hint */}
        <p className="mt-4 text-center text-xs text-white/70">
          დააჭირეთ <kbd className="px-1.5 py-0.5 rounded bg-white/20">Esc</kbd> დასახურად
        </p>
      </div>
    </div>
  );

  if (typeof window === "undefined") return null;

  return createPortal(modalContent, document.body);
}

// Quick Link Component
function QuickLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors"
    >
      {children}
    </Link>
  );
}

// Icons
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

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ImageIcon({ className }: { className?: string }) {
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
        d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
      />
    </svg>
  );
}
