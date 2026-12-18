import { siteConfig } from "@/config/site";

export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        name: siteConfig.name,
        url: siteConfig.url,
        logo: `${siteConfig.url}${siteConfig.logoPath}`,
        description: siteConfig.description,
        email: siteConfig.contact.email,
      }}
    />
  );
}

export function WebSiteSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: siteConfig.name,
        url: siteConfig.url,
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteConfig.url}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      }}
    />
  );
}

export function BreadcrumbSchema({ items = [] }) {
  if (!items.length) return null;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.label,
          item: `${siteConfig.url}${item.href}`,
        })),
      }}
    />
  );
}

export function ProductSchema({ product }) {
  if (!product) return null;
  const approvedReviews = (product.reviews || []).filter((r) => r.is_approved);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description || product.description || product.name,
    sku: product.sku || undefined,
    image: product.image_url ? [product.image_url] : undefined,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    ...(product.retail_price !== null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: product.currency || "INR",
            price: product.retail_price,
            availability: "https://schema.org/InStock",
            url: `${siteConfig.url}/products/${product.slug}`,
          },
        }
      : {}),
    ...(approvedReviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: (
              approvedReviews.reduce((s, r) => s + Number(r.rating), 0) /
              approvedReviews.length
            ).toFixed(1),
            reviewCount: approvedReviews.length,
          },
        }
      : {}),
  };

  return <JsonLd data={schema} />;
}
