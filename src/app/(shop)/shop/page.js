import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getCategories, getProducts } from "@/services/products.service";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  "use cache";
  return buildPageMetadata({
    path: "/shop",
    title: "Shop Online",
    description:
      "Buy organic dehydrated vegetable powders, fruit powders, and spice powders online from AVSHDH ORGANICS.",
  });
}

async function RetailCatalog({ searchParamsPromise }) {
  await connection();
  const params = await searchParamsPromise;
  const search = params?.q || "";
  const categorySlug = params?.category || "";
  const sort = params?.sort || "newest";

  const [productsRes, categoriesRes] = await Promise.all([
    getProducts({ channel: "retail", categorySlug, search, sort }),
    getCategories(),
  ]);

  const categories = categoriesRes.data || [];

  return (
    <div className="space-y-8">
      {/* Search, Category Filter & Sorting Bar */}
      <form method="GET" action="/shop" className="grid gap-3 rounded-xl border border-stone-200 bg-[#F7F7EF] p-4 sm:grid-cols-12">
        <input
          type="text"
          name="q"
          defaultValue={search}
          placeholder="Search dehydrated powders, spices..."
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm sm:col-span-5"
        />

        <select
          name="category"
          defaultValue={categorySlug}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm sm:col-span-3"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          name="sort"
          defaultValue={sort}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm sm:col-span-2"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>

        <button
          type="submit"
          className="rounded-lg bg-[#245C28] px-4 py-2 text-sm font-semibold text-white hover:bg-[#183F20] sm:col-span-2 cursor-pointer"
        >
          Apply
        </button>
      </form>

      {(search || categorySlug) ? (
        <div className="flex items-center justify-between text-sm text-stone-600">
          <span>
            Showing {productsRes.data.length} result(s)
            {search ? ` for "${search}"` : ""}
          </span>
          <Link href="/shop" className="font-medium text-[#245C28] hover:underline">
            Clear filters
          </Link>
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

export default function ShopPage({ searchParams }) {
  return (
    <div>
      <PageHeader
        badge="B2C Domestic Retail"
        title="Shop Organic & Dehydrated Ingredients"
        description="Pure, lab-tested dehydrated onion, tomato, garlic, ginger powders and agricultural staples delivered across India."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading retail catalog..." />}>
          <RetailCatalog searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
