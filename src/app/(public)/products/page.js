import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductGrid } from "@/components/products/ProductGrid";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";
import { getCategories, getProducts } from "@/services/products.service";

export async function generateMetadata() {
  return buildPageMetadata({
    path: "/products",
    title: "Agricultural & Dehydrated Food Ingredients",
    description:
      "Browse DDGS, dehydrated onion powder, tomato powder, garlic powder, ginger powder, and bulk food ingredients from AVSHDH ORGANICS.",
  });
}

async function ProductsCatalog({ searchParamsPromise }) {
  const params = await searchParamsPromise;
  const activeCategory = params?.category || "";
  const search = params?.q || "";

  const [productsRes, categoriesRes] = await Promise.all([
    getProducts({ categorySlug: activeCategory, search }),
    getCategories(),
  ]);

  const categories = categoriesRes.data || [];

  return (
    <div className="space-y-8">
      {categories.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/products"
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              !activeCategory
                ? "bg-[#245C28] text-white"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-[#F7F7EF]"
            }`}
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeCategory === cat.slug
                  ? "bg-[#245C28] text-white"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-[#F7F7EF]"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      ) : null}

      <ProductGrid
        products={productsRes.data}
        error={productsRes.error}
        isConfigured={productsRes.isConfigured}
      />
    </div>
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <div>
      <PageHeader
        badge="Complete Catalog"
        title="Agricultural & Dehydrated Food Ingredients"
        description="Explore our full range of DDGS, dehydrated onion, tomato, garlic, ginger powders, and custom bulk ingredients."
      />
      <Container className="py-12">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Products", href: "/products" },
          ]}
        />
        <Suspense fallback={<LoadingState label="Loading product catalog..." />}>
          <ProductsCatalog searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
