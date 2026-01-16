import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  getStoreCategoryBySlug,
  getStoreProductsPaginated,
  getStoreSubcategories,
  mapStoreProductToWCProduct,
  mapStoreCategoryToWCCategory,
  type StoreProductsParams,
} from "@/lib/woocommerce/store-api";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { ProductSort } from "@/components/product/ProductSort";
import { Pagination } from "@/components/product/Pagination";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    page?: string;
    orderby?: string;
    min_price?: string;
    max_price?: string;
  }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const storeCategory = await getStoreCategoryBySlug(slug);

  if (!storeCategory) {
    return {
      title: "კატეგორია ვერ მოიძებნა",
    };
  }

  const category = mapStoreCategoryToWCCategory(storeCategory);

  return {
    title: category.name,
    description:
      category.description || `${category.name} - იყიდეთ WinWin Shop-ში`,
    openGraph: {
      title: category.name,
      description: category.description,
      images: category.image
        ? [
            {
              url: category.image.src,
              alt: category.image.alt || category.name,
            },
          ]
        : undefined,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const queryParams = await searchParams;

  const storeCategory = await getStoreCategoryBySlug(slug);

  if (!storeCategory) {
    notFound();
  }

  const category = mapStoreCategoryToWCCategory(storeCategory);

  const page = parseInt(queryParams.page || "1", 10);
  const perPage = 12;

  const apiParams: StoreProductsParams = {
    category: String(category.id),
    page,
    per_page: perPage,
  };

  // Apply sorting
  if (queryParams.orderby) {
    switch (queryParams.orderby) {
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

  if (queryParams.min_price) {
    apiParams.min_price = queryParams.min_price;
  }

  if (queryParams.max_price) {
    apiParams.max_price = queryParams.max_price;
  }

  const [productsResult, storeSubcategories] = await Promise.all([
    getStoreProductsPaginated(apiParams),
    getStoreSubcategories(category.id),
  ]);

  const products = productsResult.data.map(mapStoreProductToWCProduct);
  const total = productsResult.total;
  const totalPages = productsResult.totalPages;
  const subcategories = storeSubcategories.map(mapStoreCategoryToWCCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Category Header */}
      <div className="mb-8">
        {category.image && (
          <div className="relative mb-6 h-48 overflow-hidden rounded-lg sm:h-64">
            <Image
              src={category.image.src}
              alt={category.image.alt || category.name}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="absolute inset-0 flex items-center justify-center">
              <h1 className="text-3xl font-bold text-white sm:text-4xl">
                {category.name}
              </h1>
            </div>
          </div>
        )}

        {!category.image && (
          <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
        )}

        {category.description && (
          <div
            className="mt-4 prose prose-sm max-w-none text-gray-600"
            dangerouslySetInnerHTML={{ __html: category.description }}
          />
        )}

        <p className="mt-2 text-gray-500">{total} პროდუქტი</p>
      </div>

      {/* Subcategories */}
      {subcategories.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            ქვეკატეგორიები
          </h2>
          <div className="flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <Link
                key={sub.id}
                href={`/category/${sub.slug}`}
                className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:border-gray-400 hover:bg-gray-50"
              >
                {sub.name}
                {sub.count > 0 && (
                  <span className="ml-1 text-gray-400">({sub.count})</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Sort Bar */}
      <div className="mb-6 flex items-center justify-between">
        <div />
        <Suspense
          fallback={
            <div className="h-10 w-40 animate-pulse rounded bg-gray-100" />
          }
        >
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
  );
}
