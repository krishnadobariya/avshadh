import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Leaf, ShieldCheck, Sprout, Wheat } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductsHeroBanner } from "@/components/products/ProductsHeroBanner";
import { ProductRangeExplorer } from "@/components/products/ProductRangeExplorer";
import { buildPageMetadata } from "@/lib/seo";
import { getCategories, getProducts } from "@/services/products.service";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";

export async function generateMetadata() {
  "use cache";
  return buildPageMetadata({
    path: "/products",
    title: "Agricultural, Dehydrated Powders & DDGS Products",
    description:
      "Browse 17 varieties of dehydrated vegetable powders, spray-dried fruit powders, moringa, raw banana powder, and Corn & Rice DDGS from AVSHDH ORGANICS.",
  });
}

async function LiveCatalogSection({ searchParamsPromise }) {
  await connection();
  const params = await searchParamsPromise;
  const activeCategory = params?.category || "";
  const search = params?.q || "";

  const [productsRes, categoriesRes] = await Promise.all([
    getProducts({ categorySlug: activeCategory, search }),
    getCategories(),
  ]);

  const products = productsRes.data || [];
  const categories = categoriesRes.data || [];

  if (products.length === 0) return null;

  return (
    <section className="border-t border-stone-200/80 bg-white py-14">
      <Container className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-bold text-[#183F20]">
            Online Storefront Catalog
          </h2>
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/products"
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  !activeCategory
                    ? "bg-[#245C28] text-white"
                    : "border border-stone-200 bg-white text-stone-700 hover:bg-[#F7F7EF]"
                }`}
              >
                All
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    activeCategory === cat.slug
                      ? "bg-[#245C28] text-white"
                      : "border border-stone-200 bg-white text-stone-700 hover:bg-[#F7F7EF]"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        <ProductGrid
          products={products}
          error={productsRes.error}
          isConfigured={productsRes.isConfigured}
        />
      </Container>
    </section>
  );
}

async function DatabaseRangeExplorer() {
  await connection();
  const [{ data }, { user }] = await Promise.all([
    getProducts(),
    getCurrentUser(),
  ]);

  if (!data || data.length === 0) {
    return <ProductRangeExplorer />;
  }

  let wishlistedIds = [];
  if (user) {
    const supabase = await createClient();
    if (supabase) {
      const { data: wishRows } = await supabase
        .from("wishlists")
        .select("product_id")
        .eq("user_id", user.id);
      wishlistedIds = (wishRows || []).map((r) => r.product_id);
    }
  }

  const fallbackBySlug = new Map(
    AVSHDH_PRODUCT_RANGE.map((item) => [item.slug, item])
  );

  const mapped = data.map((p) => {
    const fallback = fallbackBySlug.get(p.slug);
    const images = Array.isArray(p.product_images) ? p.product_images : [];
    const primaryImg =
      images.find((i) => i.is_primary)?.image_url ||
      images[0]?.image_url ||
      fallback?.image ||
      "/images/hero-ingredients.jpg";
    const variants = Array.isArray(p.product_variants)
      ? p.product_variants.filter((v) => v.is_active !== false)
      : [];
    const retailOptions =
      variants.length > 0
        ? variants.map((v) => ({
            id: v.id,
            label: v.label,
            price: Number(v.b2c_price) || 0,
          }))
        : fallback?.retailOptions || [{ label: "250g Pouch", price: 149 }];

    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.categories?.name || fallback?.category || "Vegetable & Spice Powders",
      gradeType: fallback?.gradeType || (p.slug?.includes("ddgs") ? "DDGS Feed" : "Regular"),
      freshSource: fallback?.freshSource || p.origin_country || "Indian Farm Produce",
      convertedForm: fallback?.convertedForm || "Export Grade Powder",
      grade: fallback?.grade || p.short_description || "Pure Grade",
      pack: fallback?.pack || `${p.b2b_min_order_qty || 1} ${p.b2b_min_order_unit || "MT"} Bulk & Retail`,
      image: primaryImg,
      imgPos: fallback?.imgPos || "object-center",
      retailOptions,
    };
  });

  return (
    <ProductRangeExplorer
      initialProducts={mapped}
      initialWishlistedIds={wishlistedIds}
    />
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <div>
      {/* 1. Interactive Botanical Drip-Wave Hero ("Welcome to Our Land") */}
      <ProductsHeroBanner />

      {/* 2. Organic Farm Curved Window Section (matching reference 4) */}
      <section className="relative overflow-hidden bg-white pt-14 text-[#183F20] sm:pt-16">
        <Container className="relative z-10">
          <div className="mx-auto max-w-4xl text-center">
            <Leaf className="mx-auto h-7 w-7 text-[#245C28]" />
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#183F20] sm:text-4xl">
              Organic Farm to Fine Powder
            </h2>
            <div className="mx-auto mt-2 h-0.5 w-14 rounded-full bg-[#C6A64B]" />
          </div>

          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
            {/* Left Botanical Icon Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
              <div className="flex flex-col items-center rounded-2xl bg-[#F7F7EF] p-4 text-center">
                <Sprout className="h-6 w-6 text-[#245C28]" />
                <span className="mt-2 text-xs font-bold text-[#183F20]">
                  Clean Harvest
                </span>
              </div>
              <div className="flex flex-col items-center rounded-2xl bg-[#F7F7EF] p-4 text-center">
                <ShieldCheck className="h-6 w-6 text-[#245C28]" />
                <span className="mt-2 text-xs font-bold text-[#183F20]">
                  80–100 Mesh
                </span>
              </div>
              <div className="flex flex-col items-center rounded-2xl bg-[#F7F7EF] p-4 text-center">
                <Leaf className="h-6 w-6 text-[#245C28]" />
                <span className="mt-2 text-xs font-bold text-[#183F20]">
                  Zero Fillers
                </span>
              </div>
              <div className="flex flex-col items-center rounded-2xl bg-[#F7F7EF] p-4 text-center">
                <Wheat className="h-6 w-6 text-[#245C28]" />
                <span className="mt-2 text-xs font-bold text-[#183F20]">
                  DDGS &amp; Powders
                </span>
              </div>
            </div>

            {/* Right 2-Column Real Sourcing Copy */}
            <div className="grid gap-6 text-xs leading-relaxed text-stone-600 sm:grid-cols-2 sm:text-sm lg:col-span-7">
              <p>
                Every AVSHDH ORGANICS powder begins with mature, farm-fresh
                Indian produce—from garlic, white and red onions, and ginger to
                vine-ripened tomatoes, raw mangoes, amla, and moringa leaves.
              </p>
              <p>
                Through gentle dehydration, spray-drying, and fine milling, we
                convert fresh harvests into shelf-stable, aromatic powders for
                food brands, retail kitchens, and global importers.
              </p>
            </div>
          </div>
        </Container>

        {/* Full-Width Curved Process & Conversion Window Flowing Directly into #14331A */}
        <div className="relative mt-12 overflow-hidden py-20 text-white sm:py-24">
          <img
            src="/images/process-dehydration.jpg"
            alt="Controlled dehydration and milling of agricultural ingredients"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0E2513]/90 via-[#14331A]/80 to-[#0E2513]/85"
          />

          {/* Top White Wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -top-px z-10 h-12 w-full sm:h-16"
          >
            <path
              d="M0,0 L1440,0 L1440,34 C1120,86 820,6 480,32 C240,52 110,78 0,48 Z"
              fill="#FFFFFF"
            />
          </svg>

          {/* Content Inside the Window */}
          <Container className="relative z-10">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E2B448]">
                How We Convert Harvests
              </p>
              <h3 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
                Gentle Dehydration, Spray-Drying &amp; Fine Milling
              </h3>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <p className="text-xs font-bold text-[#E2B448]">01 · Sort &amp; Wash</p>
                  <p className="mt-1 text-xs text-[#F7F7EF]/85">
                    Mature farm-fresh vegetables &amp; fruits cleaned before drying.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <p className="text-xs font-bold text-[#E2B448]">02 · Dry &amp; Mill</p>
                  <p className="mt-1 text-xs text-[#F7F7EF]/85">
                    Low-heat dehydration &amp; spray-drying to lock in natural aroma.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <p className="text-xs font-bold text-[#E2B448]">03 · Pack &amp; Ship</p>
                  <p className="mt-1 text-xs text-[#F7F7EF]/85">
                    Moisture-safe 25–50 kg bulk sacks &amp; retail home pouches.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href="/our-process"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-6 py-2.5 text-xs font-bold text-[#183F20] shadow-sm transition-colors hover:bg-white"
                >
                  Explore Our Process
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Container>

          {/* Bottom Wave Flowing Directly into #D4DF84 Catalog */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-12 w-full sm:h-16"
          >
            <path
              d="M0,90 L1440,90 L1440,42 C1220,12 980,82 640,54 C340,30 160,10 0,38 Z"
              fill="#D4DF84"
            />
          </svg>
        </div>
      </section>

      {/* 3. Interactive Purchase (Add to Cart & Filter) + Overlapping Bowl Catalog (#D4DF84) */}
      <section
        id="full-range"
        className="relative overflow-hidden bg-[#D4DF84] py-16 text-[#183F20] sm:py-20"
      >
        <Container className="relative z-10">
          <Suspense fallback={<ProductRangeExplorer />}>
            <DatabaseRangeExplorer />
          </Suspense>
        </Container>
      </section>

      {/* Live Supabase Storefront Catalog (if configured with products) */}
      <Suspense fallback={<LoadingState label="Loading storefront..." />}>
        <LiveCatalogSection searchParamsPromise={searchParams} />
      </Suspense>

      {/* 4. Cattle & Livestock Feed (DDGS) Postage-Stamp Feature Section (matching reference 5) */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        {/* Pasture Backdrop */}
        <img
          src="/images/organic-grass-field.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#183F20]/45"
        />

        <Container className="relative z-10">
          {/* Scalloped Postage-Stamp Cream Card */}
          <div className="relative mx-auto max-w-2xl rounded-3xl border-4 border-dashed border-[#C6A64B]/60 bg-[#F5F0D8] px-6 py-10 text-center text-[#183F20] shadow-2xl sm:px-12 sm:py-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#245C28]">
              Cattle, Poultry &amp; Aqua Nutrition
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold leading-tight text-[#183F20] sm:text-4xl">
              Pure Nutrition for Cattle &amp; Livestock Feed
            </h2>

            {/* Cattle Silhouette Masked with Lush Green Pasture Image */}
            <div className="mx-auto my-6 w-64 sm:w-72">
              <svg
                viewBox="0 0 320 180"
                className="h-auto w-full drop-shadow-md"
                aria-label="Cattle nutrition pasture silhouette"
              >
                <defs>
                  <clipPath id="cattle-pasture-clip">
                    <path d="M55,148 L55,105 C42,102 34,90 36,76 C38,64 48,58 62,56 L82,52 C92,42 106,36 126,38 L228,40 C252,40 268,54 274,72 L286,74 C294,76 298,84 294,94 L282,102 L276,148 L258,148 L254,114 L236,114 L232,148 L214,148 L212,110 L134,112 L130,148 L112,148 L108,114 L92,114 L88,148 Z" />
                  </clipPath>
                </defs>
                <image
                  href="/images/organic-grass-field.jpg"
                  width="320"
                  height="180"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#cattle-pasture-clip)"
                />
              </svg>
            </div>

            <div className="mx-auto flex max-w-md items-center justify-between border-y border-[#183F20]/15 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#245C28]">
              <span>Corn DDGS</span>
              <span>Rice DDGS</span>
              <span>50 kg PP &amp; Bulk</span>
            </div>

            <p className="mx-auto mt-4 max-w-lg text-xs leading-relaxed text-stone-700 sm:text-sm">
              AVSHDH ORGANICS supplies high-protein, golden Corn DDGS and Rice
              DDGS with balanced moisture and digestible fiber—trusted by dairy
              farms, cattle feed mills, poultry, and aquaculture buyers.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/ddgs-supplier"
                className="inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-2.5 text-xs font-bold text-[#F7F7EF] shadow-sm transition-colors hover:bg-[#245C28]"
              >
                Explore DDGS Supply
                <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
              </Link>
              <Link
                href="/wholesale?product=Corn%20DDGS#quote-form"
                className="inline-flex items-center gap-2 rounded-full border border-[#183F20] px-6 py-2.5 text-xs font-bold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
              >
                Request Cattle Feed Quote
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
