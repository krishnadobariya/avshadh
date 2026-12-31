import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Citrus, Leaf, Package, Sprout, Wheat } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { getCategories } from "@/services/products.service";

const FALLBACK_CATEGORIES = [
  {
    id: "ddgs",
    name: "DDGS",
    slug: "ddgs",
    description:
      "Distillers Dried Grains with Solubles for animal feed and nutrition.",
  },
  {
    id: "vegetable-powders",
    name: "Vegetable Powders",
    slug: "vegetable-powders",
    description:
      "Dehydrated onion, tomato, garlic, beetroot, carrot, and spinach powders.",
  },
  {
    id: "fruit-powders",
    name: "Fruit Powders",
    slug: "fruit-powders",
    description: "Spray-dried and dehydrated natural fruit powders.",
  },
  {
    id: "spice-powders",
    name: "Spice Powders",
    slug: "spice-powders",
    description: "Dehydrated ginger and culinary spice powders.",
  },
  {
    id: "other-ingredients",
    name: "Other Ingredients",
    slug: "other-ingredients",
    description: "Custom agricultural and food-grade bulk ingredients.",
  },
];

const CATEGORY_THEMES = [
  {
    match: "ddgs",
    image: "/images/about-ddgs-grain.jpg",
    imgPos: "object-center",
    overlay: "from-[#C67D15]/75 via-[#183F20]/30 to-transparent",
    badgeBg: "bg-[#E2B448] text-[#143518]",
    Icon: Wheat,
  },
  {
    match: "vegetable-spice",
    image: "/images/prod-garlic-onion-ginger.jpg",
    imgPos: "object-center",
    overlay: "from-[#245C28]/75 via-[#183F20]/25 to-transparent",
    badgeBg: "bg-[#245C28] text-white",
    Icon: Sprout,
  },
  {
    match: "fruit-botanical",
    image: "/images/prod-fruits-powder.jpg",
    imgPos: "object-center",
    overlay: "from-[#B84A39]/75 via-[#183F20]/25 to-transparent",
    badgeBg: "bg-[#D96B43] text-white",
    Icon: Citrus,
  },
  {
    match: "vegetable-powders",
    image: "/images/prod-tomato-powder.jpg",
    imgPos: "object-center",
    overlay: "from-[#1F6A5F]/75 via-[#183F20]/25 to-transparent",
    badgeBg: "bg-[#2A7B6F] text-white",
    Icon: Leaf,
  },
  {
    match: "fruit-powders",
    image: "/images/single-aamchur.jpg",
    imgPos: "object-center",
    overlay: "from-[#8F6F24]/75 via-[#183F20]/30 to-transparent",
    badgeBg: "bg-[#C6A64B] text-[#143518]",
    Icon: Citrus,
  },
  {
    match: "root",
    image: "/images/prod-root-moringa.jpg",
    imgPos: "object-center",
    overlay: "from-[#245C28]/75 via-[#183F20]/25 to-transparent",
    badgeBg: "bg-[#245C28] text-white",
    Icon: Sprout,
  },
  {
    match: "animal-feed",
    image: "/images/wholesale-packaging.jpg",
    imgPos: "object-center",
    overlay: "from-[#C67D15]/75 via-[#183F20]/30 to-transparent",
    badgeBg: "bg-[#E2B448] text-[#143518]",
    Icon: Wheat,
  },
  {
    match: "spice-powders",
    image: "/images/about-spice-powders-hero.jpg",
    imgPos: "object-center",
    overlay: "from-[#B84A39]/75 via-[#183F20]/25 to-transparent",
    badgeBg: "bg-[#D96B43] text-white",
    Icon: Leaf,
  },
  {
    match: "other",
    image: "/images/prod-botanical-powders.jpg",
    imgPos: "object-center",
    overlay: "from-[#1F6A5F]/75 via-[#183F20]/25 to-transparent",
    badgeBg: "bg-[#2A7B6F] text-white",
    Icon: Package,
  },
];

function getCategoryTheme(cat, idx) {
  const slug = String(cat?.slug || "").toLowerCase();
  return (
    CATEGORY_THEMES.find((t) => slug === t.match || slug.includes(t.match)) ||
    CATEGORY_THEMES[idx % CATEGORY_THEMES.length]
  );
}

export async function ProductCategoriesSection() {
  await connection();
  const { data } = await getCategories();
  const categories = data && data.length > 0 ? data : FALLBACK_CATEGORIES;

  const gridColsClass =
    categories.length >= 5
      ? "sm:grid-cols-2 lg:grid-cols-5"
      : categories.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-20">
      {/* Clearly Visible Animated Geometric & Botanical Background Objects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Soft ambient glows */}
        <div className="animate-bg-drift absolute -left-20 top-0 h-[360px] w-[360px] rounded-full bg-[#E2B448]/18 blur-[95px]" />
        <div className="animate-bg-drift-reverse absolute -right-20 top-8 h-[400px] w-[400px] rounded-full bg-[#245C28]/14 blur-[105px]" />

        {/* Left rotating concentric ring cluster */}
        <div className="animate-orbit-cw absolute -left-20 top-12 hidden h-56 w-56 items-center justify-center rounded-full border-2 border-dashed border-[#C6A64B]/30 lg:flex">
          <div className="h-36 w-36 rounded-full border border-[#245C28]/25" />
        </div>

        {/* Right counter-rotating concentric ring cluster */}
        <div className="animate-orbit-ccw absolute -right-24 top-16 hidden h-64 w-64 items-center justify-center rounded-full border-2 border-dashed border-[#245C28]/25 lg:flex">
          <div className="h-40 w-40 rounded-full border border-[#C6A64B]/30" />
        </div>

        {/* Floating crisp geometric diamonds & rounded squares */}
        <span
          style={{ animationDelay: "0s" }}
          className="animate-float-badge absolute left-[8%] top-28 hidden h-6 w-6 rotate-45 rounded-md border-2 border-[#C6A64B]/45 bg-[#E2B448]/15 lg:block"
        />
        <span
          style={{ animationDelay: "1.2s" }}
          className="animate-float-badge absolute left-[14%] bottom-24 hidden h-4 w-4 rounded-full border-2 border-[#245C28]/35 bg-[#245C28]/10 lg:block"
        />
        <span
          style={{ animationDelay: "0.7s" }}
          className="animate-float-badge absolute right-[9%] top-24 hidden h-7 w-7 rotate-12 rounded-lg border-2 border-[#245C28]/35 bg-[#245C28]/10 lg:block"
        />
        <span
          style={{ animationDelay: "1.8s" }}
          className="animate-float-badge absolute right-[15%] bottom-24 hidden h-5 w-5 rotate-45 rounded-sm border-2 border-[#C6A64B]/45 bg-[#E2B448]/15 lg:block"
        />
      </div>

      <Container className="relative z-10">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A64B]">
            Core Portfolio
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#183F20] sm:text-4xl">
            Product Categories
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Browse our agricultural &amp; dehydrated ingredient categories for
            wholesale and retail supply.
          </p>
        </div>

        {/* Overlapping Photo Cards + Dark Rounded Band Behind Lower Half */}
        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 top-24 rounded-3xl bg-gradient-to-br from-[#183F20] via-[#1D4A23] to-[#123016] shadow-xl sm:top-28 sm:rounded-[32px]"
          />

          <div
            className={`relative z-10 grid gap-5 px-4 pb-8 sm:px-8 ${gridColsClass}`}
          >
            {categories.map((cat, idx) => {
              const theme = getCategoryTheme(cat, idx);
              const Icon = theme.Icon;
              return (
                <Link
                  key={cat.id || cat.slug}
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5 transition-all duration-200 hover:-translate-y-1.5 hover:shadow-2xl"
                >
                  {/* Top Photo Header with Color Wash */}
                  <div className="relative h-32 overflow-hidden bg-stone-100">
                    <img
                      src={theme.image}
                      alt={cat.name}
                      className={`h-full w-full object-cover ${theme.imgPos} transition-transform duration-500 group-hover:scale-110`}
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${theme.overlay}`}
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-black/35 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Overlapping Floating Circular Icon Seal */}
                  <div className="relative z-10 -mt-6 px-4">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full shadow-md ring-4 ring-white transition-transform duration-200 group-hover:scale-110 ${theme.badgeBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>

                  {/* Bottom White Card Content */}
                  <div className="flex flex-1 flex-col justify-between px-4 pb-4 pt-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#183F20] group-hover:text-[#245C28] sm:text-base">
                        {cat.name}
                      </h3>
                      {cat.description ? (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
                          {cat.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs font-bold text-[#245C28]">
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom View All Link */}
        <div className="mt-8 flex justify-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-[#183F20]/20 bg-[#F7F7EF] px-5 py-2.5 text-xs font-bold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white sm:text-sm"
          >
            View All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
