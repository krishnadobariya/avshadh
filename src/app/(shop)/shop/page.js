import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Leaf, Search, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getCategories, getProducts } from "@/services/products.service";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return buildPageMetadata({
    path: "/shop",
    title: "Product Catalog",
    description:
      "Browse organic dehydrated vegetable powders, fruit powders, spice powders, and DDGS from AVSHDH ORGANICS and request a quote.",
  });
}

async function RetailCatalog({ searchParamsPromise }) {
  await connection();
  const params = await searchParamsPromise;
  const search = params?.q || "";
  const categorySlug = params?.category || "";
  const sort = params?.sort || "newest";

  const [productsRes, categoriesRes] = await Promise.all([
    getProducts({ categorySlug, search, sort }),
    getCategories(),
  ]);

  const categories = categoriesRes.data || [];

  return (
    <div className="space-y-8">
      {/* Sleek Search, Category Filter & Sorting Toolbar */}
      <div className="rounded-3xl border border-[#183F20]/10 bg-white p-5 shadow-sm sm:p-6">
        <form method="GET" action="/shop" className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              name="q"
              defaultValue={search}
              placeholder="Search dehydrated powders, fruit powders, DDGS..."
              className="w-full rounded-2xl border border-stone-200 bg-[#F9F9F4] py-2.5 pl-10 pr-4 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            name="category"
            defaultValue={categorySlug}
            className="rounded-2xl border border-stone-200 bg-[#F9F9F4] px-4 py-2.5 text-sm text-[#183F20] focus:border-[#E2B448] focus:bg-white focus:outline-none sm:col-span-3"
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
            className="rounded-2xl border border-stone-200 bg-[#F9F9F4] px-4 py-2.5 text-sm text-[#183F20] focus:border-[#E2B448] focus:bg-white focus:outline-none sm:col-span-2"
          >
            <option value="newest">Newest</option>
            <option value="name_asc">Name: A to Z</option>
          </select>

          <button
            type="submit"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#183F20] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#245C28] sm:col-span-2"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#E2B448]" />
            Apply
          </button>
        </form>

        {categories.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4">
            <Link
              href="/shop"
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                !categorySlug
                  ? "bg-[#183F20] text-white"
                  : "border border-stone-200 bg-[#F9F9F4] text-[#183F20] hover:border-[#183F20]/40"
              }`}
            >
              All ({productsRes.data.length})
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/shop?category=${encodeURIComponent(c.slug)}${search ? `&q=${encodeURIComponent(search)}` : ""}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  categorySlug === c.slug
                    ? "bg-[#183F20] text-white"
                    : "border border-stone-200 bg-[#F9F9F4] text-[#183F20] hover:border-[#183F20]/40"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {search || categorySlug ? (
        <div className="flex items-center justify-between rounded-2xl bg-[#EEF2E6] px-4 py-2.5 text-sm text-[#183F20]">
          <span>
            Showing <strong>{productsRes.data.length}</strong> product(s)
            {search ? ` for "${search}"` : ""}
          </span>
          <Link href="/shop" className="font-semibold text-[#245C28] hover:underline">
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
    <div className="bg-[#F9F9F4]">
      {/* Unique Split Botanical Hero with Product Mosaic */}
      <section className="relative overflow-hidden bg-[#183F20] py-12 text-white sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="animate-bg-drift absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#E2B448]/15 blur-3xl" />
          <div className="animate-bg-drift-reverse absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#245C28]/45 blur-3xl" />
          <div className="animate-orbit-cw absolute -right-20 top-10 hidden h-72 w-72 rounded-full border border-dashed border-[#E2B448]/20 lg:block" />
        </div>

        <Container className="relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy & Actions */}
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E2B448]">
                <Sparkles className="h-3.5 w-3.5" />
                B2C Retail &amp; B2B Bulk Catalog
              </span>

              <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                Organic &amp; Dehydrated{" "}
                <span className="italic text-[#E2B448]">Ingredients</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[#F7F7EF]/85 sm:text-base">
                Pure, lab-tested dehydrated onion, tomato, garlic, ginger, fruit
                powders, and DDGS. Explore our full range and send an enquiry for
                retail packs or bulk export supply.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/wholesale#quote-form"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-6 py-3 text-sm font-bold text-[#183F20] shadow-md transition-colors hover:bg-white"
                >
                  Request Custom Quote
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/wholesale"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                >
                  Global Export Portal
                </Link>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 text-xs font-medium text-[#F7F7EF]/90">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5">
                  <Leaf className="h-3.5 w-3.5 text-[#E2B448]" />
                  100% Natural &amp; Pure
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E2B448]" />
                  Lab-Tested &amp; COA Ready
                </span>
              </div>
            </div>

            {/* Right Unique Visual Showcase Grid */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              <div className="col-span-2 overflow-hidden rounded-3xl border border-[#E2B448]/30 bg-[#F7F7EF] p-1.5 shadow-xl">
                <div className="relative h-44 overflow-hidden rounded-2xl">
                  <img
                    src="/images/prod-botanical-powders.jpg"
                    alt="Dehydrated vegetable, fruit, and botanical powders"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#183F20]/90 px-3 py-1 text-[11px] font-bold text-[#E2B448] backdrop-blur-xs">
                    80–100 Mesh &amp; Spray-Dried
                  </span>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-1 shadow-lg">
                <div className="relative h-28 overflow-hidden rounded-xl">
                  <img
                    src="/images/single-orange.jpg"
                    alt="Spray-dried fruit powders"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    Fruit Powders
                  </span>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-1 shadow-lg">
                <div className="relative h-28 overflow-hidden rounded-xl">
                  <img
                    src="/images/about-ddgs-grain.jpg"
                    alt="Corn and Rice DDGS animal feed"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    Corn &amp; Rice DDGS
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <Suspense fallback={<LoadingState label="Loading product catalog..." />}>
          <RetailCatalog searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
