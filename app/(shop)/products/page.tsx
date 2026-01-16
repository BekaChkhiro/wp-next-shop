import { Suspense } from "react";
import {
  getStoreProductsPaginated,
  getStoreTopCategories,
  mapStoreProductToWCProduct,
  mapStoreCategoryToWCCategory,
  type StoreProductsParams,
} from "@/lib/woocommerce/store-api";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { ProductFilters } from "@/components/product/ProductFilters";
import { ProductSort } from "@/components/product/ProductSort";
import { Pagination } from "@/components/product/Pagination";
import type { Metadata } from "next";
import type { WCProduct, WCProductCategory } from "@/types/woocommerce";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "პროდუქცია",
  description: "აღმოაჩინეთ ჩვენი პროდუქციის კოლექცია",
};

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    orderby?: string;
    category?: string;
    min_price?: string;
    max_price?: string;
    stock_status?: string;
    on_sale?: string;
    search?: string;
    featured?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;

  let categories: WCProductCategory[] = [];
  try {
    const storeCategories = await getStoreTopCategories();
    categories = storeCategories.map(mapStoreCategoryToWCCategory);
  } catch (error) {
    console.error("Failed to fetch categories:", error);
  }

  const page = parseInt(params.page || "1", 10);
  const perPage = 12;

  const apiParams: StoreProductsParams = {
    page,
    per_page: perPage,
  };

  // Apply sorting
  if (params.orderby) {
    switch (params.orderby) {
      case "date-asc":
        apiParams.orderby = "date";
        apiParams.order = "asc";
        break;
      case "date-desc":
        apiParams.orderby = "date";
        apiParams.order = "desc";
        break;
      case "price-asc":
        apiParams.orderby = "price";
        apiParams.order = "asc";
        break;
      case "price-desc":
        apiParams.orderby = "price";
        apiParams.order = "desc";
        break;
      case "popularity":
        apiParams.orderby = "popularity";
        break;
      case "rating":
        apiParams.orderby = "rating";
        break;
    }
  }

  // Apply filters
  if (params.category) {
    const category = categories.find((c) => c.slug === params.category);
    if (category) {
      apiParams.category = String(category.id);
    }
  }

  if (params.min_price) {
    apiParams.min_price = params.min_price;
  }

  if (params.max_price) {
    apiParams.max_price = params.max_price;
  }

  if (params.stock_status && ['instock', 'outofstock', 'onbackorder'].includes(params.stock_status)) {
    apiParams.stock_status = params.stock_status as 'instock' | 'outofstock' | 'onbackorder';
  }

  if (params.on_sale === "true") {
    apiParams.on_sale = true;
  }

  if (params.search) {
    apiParams.search = params.search;
  }

  // Note: Store API doesn't support 'featured' filter directly
  // Skip featured filter for now

  let products: WCProduct[] = [];
  let total = 0;
  let totalPages = 0;

  try {
    const result = await getStoreProductsPaginated(apiParams);
    products = result.data.map(mapStoreProductToWCProduct);
    total = result.total;
    totalPages = result.totalPages;
  } catch (error) {
    console.error("Failed to fetch products:", error);
  }

  const searchQuery = params.search?.trim();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {searchQuery ? (
            <>
              ძიება: <span className="text-[#E93A41]">&ldquo;{searchQuery}&rdquo;</span>
            </>
          ) : (
            "პროდუქცია"
          )}
        </h1>
        <p className="mt-1 text-gray-500">
          {total} პროდუქტი მოიძებნა
        </p>
      </div>

      <div className="lg:grid lg:grid-cols-4 lg:gap-8">
        {/* Sidebar Filters */}
        <div className="hidden lg:block">
          <Suspense fallback={<div className="animate-pulse h-96 bg-gray-100 rounded" />}>
            <ProductFilters categories={categories} />
          </Suspense>
        </div>

        {/* Products */}
        <div className="lg:col-span-3">
          {/* Mobile Filter + Sort Bar */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <MobileFilterButton />
            <Suspense fallback={<div className="w-40 h-10 animate-pulse bg-gray-100 rounded" />}>
              <ProductSort />
            </Suspense>
          </div>

          {/* Products Grid */}
          <Suspense fallback={<ProductGridSkeleton count={perPage} />}>
            <ProductGrid products={products} />
          </Suspense>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8">
              <Suspense fallback={null}>
                <Pagination currentPage={page} totalPages={totalPages} />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MobileFilterButton() {
  return (
    <button
      type="button"
      className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 lg:hidden"
    >
      <FilterIcon className="h-4 w-4" />
      ფილტრები
    </button>
  );
}

function FilterIcon({ className }: { className?: string }) {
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
        d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
      />
    </svg>
  );
}
