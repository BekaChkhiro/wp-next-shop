import Link from "next/link";
import Image from "next/image";
import {
  getStoreProductsPaginated,
  getStoreOnSaleProducts,
  getStoreTopCategories,
  mapStoreProductToWCProduct,
  mapStoreCategoryToWCCategory,
} from "@/lib/woocommerce/store-api";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Button } from "@/components/ui/Button";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/seo/JsonLd";
import type { WCProduct, WCProductCategory } from "@/types/woocommerce";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://winwin.ge";

export default async function HomePage() {
  let featuredProducts: WCProduct[] = [];
  let saleProducts: WCProduct[] = [];
  let categories: WCProductCategory[] = [];

  try {
    // Store API doesn't support 'featured' filter directly, so we get recent products instead
    const [recentResult, saleResult, storeCategories] = await Promise.all([
      getStoreProductsPaginated({ per_page: 8, orderby: "date", order: "desc" }),
      getStoreOnSaleProducts(4),
      getStoreTopCategories(),
    ]);

    featuredProducts = recentResult.data.map(mapStoreProductToWCProduct);
    saleProducts = saleResult.map(mapStoreProductToWCProduct);
    categories = storeCategories.map(mapStoreCategoryToWCCategory);
  } catch (error) {
    console.error("Failed to fetch home page data:", error);
  }

  return (
    <>
      <OrganizationJsonLd siteUrl={siteUrl} />
      <WebSiteJsonLd siteUrl={siteUrl} />

      <div className="flex flex-col">
        {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:py-28 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              ხარისხიანი პროდუქცია
              <br />
              <span className="text-[#E93A41]">საუკეთესო ფასებში</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-gray-500 leading-relaxed">
              აღმოაჩინეთ ჩვენი კოლექცია და იყიდეთ მარტივად, სახლიდან გაუსვლელად
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/products">
                <Button size="lg" className="shadow-lg shadow-[#E93A41]/25">
                  პროდუქციის ნახვა
                </Button>
              </Link>
              <Link href="/category/sale">
                <Button variant="outline" size="lg">
                  ფასდაკლებები
                </Button>
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -bottom-1/2 -right-1/4 h-96 w-96 rounded-full bg-[#E93A41]/5 blur-3xl" />
        <div className="absolute -top-1/4 -left-1/4 h-96 w-96 rounded-full bg-[#E93A41]/5 blur-3xl" />
      </section>

      {/* Categories Grid */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight sm:text-3xl">
            კატეგორიები
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="group relative aspect-square overflow-hidden rounded-2xl bg-gray-100 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                {category.image ? (
                  <Image
                    src={category.image.src}
                    alt={category.name}
                    fill
                    sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gray-100">
                    <span className="text-gray-300">
                      <CategoryIcon className="h-8 w-8" />
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-black/20 to-transparent p-3">
                  <span className="text-sm font-medium text-white">
                    {category.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight sm:text-3xl">
              რჩეული პროდუქტები
            </h2>
            <Link
              href="/products?featured=true"
              className="text-sm font-medium text-[#E93A41] hover:text-[#D12D34] transition-colors"
            >
              ყველა →
            </Link>
          </div>
          <div className="mt-6">
            <ProductGrid products={featuredProducts} />
          </div>
        </section>
      )}

      {/* Sale Products */}
      {saleProducts.length > 0 && (
        <section className="bg-gradient-to-br from-red-50 to-orange-50">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 lg:px-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight sm:text-3xl">
                ფასდაკლებები
              </h2>
              <Link
                href="/category/sale"
                className="text-sm font-medium text-[#E93A41] hover:text-[#D12D34] transition-colors"
              >
                ყველა →
              </Link>
            </div>
            <div className="mt-6">
              <ProductGrid products={saleProducts} />
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="bg-[#E93A41]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white tracking-tight sm:text-3xl">
              მზად ხართ შესაკვეთად?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-red-100">
              გაიარეთ უსაფრთხო შეკვეთის პროცესი და მიიღეთ თქვენი პროდუქტები პირდაპირ სახლში
            </p>
            <Link href="/products" className="mt-8 inline-block">
              <Button variant="secondary" size="lg" className="shadow-lg">
                დაიწყეთ შოპინგი
              </Button>
            </Link>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}

function CategoryIcon({ className }: { className?: string }) {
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
        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
      />
    </svg>
  );
}
