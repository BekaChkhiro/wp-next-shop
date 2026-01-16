import { notFound } from "next/navigation";
import {
  getStoreProductById,
  getStoreProductsPaginated,
  mapStoreProductToWCProduct,
  type StoreAPIProduct,
} from "@/lib/woocommerce/store-api";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductInfo } from "@/components/product/ProductInfo";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { ProductActions } from "./ProductActions";
import { ProductJsonLd, BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import type { Metadata } from "next";
import type { WCProduct, WCProductVariation } from "@/types/woocommerce";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://winwin.ge";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Helper to get related products from same category
async function getRelatedProducts(
  product: StoreAPIProduct,
  limit: number = 4
): Promise<WCProduct[]> {
  if (product.categories.length === 0) {
    return [];
  }

  const categoryId = product.categories[0].id;
  const { data } = await getStoreProductsPaginated({
    category: String(categoryId),
    per_page: limit + 1,
  });

  // Exclude current product and limit results
  return data
    .filter((p) => p.id !== product.id)
    .slice(0, limit)
    .map(mapStoreProductToWCProduct);
}

// Helper to convert Store API variations to WCProductVariation format
function mapStoreVariationsToWCVariations(
  product: StoreAPIProduct
): WCProductVariation[] {
  return product.variations.map((v) => ({
    id: v.id,
    date_created: "",
    date_modified: "",
    description: "",
    permalink: "",
    sku: "",
    price: "",
    regular_price: "",
    sale_price: "",
    on_sale: false,
    status: "publish" as const,
    purchasable: true,
    virtual: false,
    downloadable: false,
    tax_status: "taxable" as const,
    tax_class: "",
    manage_stock: false,
    stock_quantity: null,
    stock_status: "instock" as const,
    backorders: "no" as const,
    backorders_allowed: false,
    backordered: false,
    weight: "",
    dimensions: { length: "", width: "", height: "" },
    shipping_class: "",
    shipping_class_id: 0,
    image: { id: 0, src: "", name: "", alt: "" },
    attributes: v.attributes.map((attr) => ({
      id: 0,
      name: attr.name,
      option: attr.value,
    })),
    menu_order: 0,
    meta_data: [],
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const productId = parseInt(id, 10);

  if (isNaN(productId)) {
    return {
      title: "პროდუქტი ვერ მოიძებნა",
    };
  }

  const storeProduct = await getStoreProductById(productId);

  if (!storeProduct) {
    return {
      title: "პროდუქტი ვერ მოიძებნა",
    };
  }

  const product = mapStoreProductToWCProduct(storeProduct);

  return {
    title: product.name,
    description:
      product.short_description?.replace(/<[^>]*>/g, "") ||
      product.description?.replace(/<[^>]*>/g, "").slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.short_description?.replace(/<[^>]*>/g, ""),
      images: product.images[0]
        ? [
            {
              url: product.images[0].src,
              alt: product.images[0].alt || product.name,
            },
          ]
        : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const productId = parseInt(id, 10);

  if (isNaN(productId)) {
    notFound();
  }

  const storeProduct = await getStoreProductById(productId);

  if (!storeProduct) {
    notFound();
  }

  const product = mapStoreProductToWCProduct(storeProduct);

  const [variations, relatedProducts] = await Promise.all([
    product.type === "variable"
      ? mapStoreVariationsToWCVariations(storeProduct)
      : [],
    getRelatedProducts(storeProduct, 4),
  ]);

  const breadcrumbItems = [
    { name: "მთავარი", url: "/" },
    { name: "პროდუქტები", url: "/products" },
    ...(product.categories[0]
      ? [{ name: product.categories[0].name, url: `/category/${product.categories[0].slug}` }]
      : []),
    { name: product.name, url: `/products/${product.id}` },
  ];

  return (
    <>
      <ProductJsonLd product={product} siteUrl={siteUrl} />
      <BreadcrumbJsonLd items={breadcrumbItems} siteUrl={siteUrl} />

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="lg:grid lg:grid-cols-2 lg:gap-12">
          {/* Gallery */}
          <div>
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          {/* Product Info & Actions */}
          <div className="mt-8 lg:mt-0">
            <ProductInfo product={product} />

            <div className="mt-8">
              <ProductActions product={product} variations={variations} />
            </div>

            {/* Full Description */}
            {product.description && (
              <div className="mt-8 border-t pt-8">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                  აღწერა
                </h2>
                <div
                  className="prose prose-sm max-w-none text-gray-600"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 border-t pt-8">
            <RelatedProducts products={relatedProducts} />
          </div>
        )}
      </div>
    </>
  );
}
