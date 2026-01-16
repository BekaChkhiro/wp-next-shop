import type { WCProduct, WCProductCategory } from "@/types/woocommerce";

interface JsonLdProps {
  type: "Product" | "Organization" | "BreadcrumbList" | "WebSite";
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// Product structured data
export function ProductJsonLd({
  product,
  siteUrl,
}: {
  product: WCProduct;
  siteUrl: string;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description?.replace(/<[^>]*>/g, "") || product.description?.replace(/<[^>]*>/g, ""),
    image: product.images.map((img) => img.src),
    sku: product.sku || String(product.id),
    brand: {
      "@type": "Brand",
      name: "WinWin Shop",
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.id}`,
      priceCurrency: "GEL",
      price: product.price,
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      availability: product.stock_status === "instock"
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return <JsonLd type="Product" data={structuredData} />;
}

// Organization structured data
export function OrganizationJsonLd({ siteUrl }: { siteUrl: string }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "WinWin Shop",
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    sameAs: [
      // Add social media links here
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: ["Georgian"],
    },
  };

  return <JsonLd type="Organization" data={structuredData} />;
}

// WebSite structured data with search
export function WebSiteJsonLd({ siteUrl }: { siteUrl: string }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "WinWin Shop",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/products?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return <JsonLd type="WebSite" data={structuredData} />;
}

// Breadcrumb structured data
export function BreadcrumbJsonLd({
  items,
  siteUrl,
}: {
  items: { name: string; url: string }[];
  siteUrl: string;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteUrl}${item.url}`,
    })),
  };

  return <JsonLd type="BreadcrumbList" data={structuredData} />;
}

// Category/Collection structured data
export function CategoryJsonLd({
  category,
  products,
  siteUrl,
}: {
  category: WCProductCategory;
  products: WCProduct[];
  siteUrl: string;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.description?.replace(/<[^>]*>/g, "") || `${category.name} - WinWin Shop`,
    url: `${siteUrl}/category/${category.slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 10).map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/products/${product.id}`,
        name: product.name,
      })),
    },
  };

  return <JsonLd type="BreadcrumbList" data={structuredData} />;
}
