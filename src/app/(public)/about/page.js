import Link from "next/link";
import { ArrowRight, Globe, Leaf, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  "use cache";
  return buildPageMetadata({
    path: "/about",
    title: "About Us",
    description:
      "Learn about AVSHDH ORGANICS — an Indian and international supplier of dehydrated vegetable powders, DDGS animal feed ingredients, and organic agricultural products.",
  });
}

const CORE_COLLECTION = [
  {
    title: "Dehydrated & SD Powders",
    subtitle: "ONION • GARLIC • GINGER • TOMATO • MORINGA • FRUIT",
    image: "/images/hero-ingredients.jpg",
    href: "/products#full-range",
  },
  {
    title: "Corn & Rice DDGS",
    subtitle: "DAIRY • POULTRY • AQUA FEED",
    image: "/images/about-ddgs-grain.jpg",
    href: "/ddgs-supplier",
  },
  {
    title: "Bulk & Retail Packs",
    subtitle: "25–50 KG SACKS • HOME POUCHES",
    image: "/images/wholesale-packaging.jpg",
    href: "/wholesale",
  },
];

const ARCH_PILLARS = [
  {
    label: "SOURCE",
    image: "/images/organic-grass-field.jpg",
    alt: "Clean Indian agricultural farm sourcing",
  },
  {
    label: "DEHYDRATE",
    image: "/images/process-dehydration.jpg",
    alt: "Controlled dehydration and fine milling",
  },
  {
    label: "DISPATCH",
    image: "/images/wholesale-packaging.jpg",
    alt: "25–50 kg bulk sacks and export dispatch",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* 1. Centered Golden-Forest Hero Covering Behind Navbar + Sage 3-Pillar Wave */}
      <section className="relative overflow-hidden bg-[#1D2E1A] text-white">
        {/* Full-Bleed Atmospheric Sunlit Background Extending Under Navbar */}
        <div className="relative pb-28 pt-36 sm:pb-36 sm:pt-44">
          <img
            src="/images/organic-grass-field.jpg"
            alt="Sunlit green organic agricultural herb fields"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#172816]/75 via-[#283B1F]/65 to-[#1D2E1A]/90"
          />

          <Container className="relative z-10 text-center">
            <p className="text-xs font-medium tracking-wide text-[#E5E7C3] sm:text-sm">
              Pure Sourcing, Controlled Dehydration, Global Supply
            </p>
            <h1 className="mx-auto mt-3 max-w-3xl font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Pure Organic Ingredients
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-[#F7F7EF]/85 sm:text-sm">
              Dehydrated onion, tomato, garlic, and ginger powders alongside
              high-protein Corn &amp; Rice DDGS—supplied across India and global
              export markets.
            </p>
            <div className="mt-7 flex justify-center">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#B9BE7B] px-7 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#183F20] shadow-lg transition-colors hover:bg-[#E2B448]"
              >
                Explore Products
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Container>

          {/* Organic Rolling Wave into Sage-Green 3-Pillar Strip */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -bottom-px h-12 w-full sm:h-16"
          >
            <path
              d="M0,44 C260,84 520,10 820,42 C1100,72 1290,18 1440,36 L1440,90 L0,90 Z"
              fill="#3F5340"
            />
          </svg>
        </div>

        {/* Sage-Green 3-Pillar Facts Band (matching reference) */}
        <div className="relative bg-[#3F5340] pb-16 pt-6 text-white sm:pb-20 sm:pt-8">
          <Container>
            <div className="grid gap-8 text-center sm:grid-cols-3">
              <div className="flex flex-col items-center space-y-2.5">
                <Leaf className="h-8 w-8 stroke-[1.5] text-[#D7DC9C]" />
                <p className="font-serif text-lg font-bold text-white">
                  100% Pure Origin
                </p>
                <p className="max-w-[220px] text-xs text-[#F7F7EF]/80">
                  Single-ingredient powders &amp; DDGS with zero fillers
                </p>
              </div>

              <div className="flex flex-col items-center space-y-2.5">
                <ShieldCheck className="h-8 w-8 stroke-[1.5] text-[#D7DC9C]" />
                <p className="font-serif text-lg font-bold text-white">
                  80–100 Fine Mesh
                </p>
                <p className="max-w-[220px] text-xs text-[#F7F7EF]/80">
                  Controlled dehydration &amp; batch-checked milling
                </p>
              </div>

              <div className="flex flex-col items-center space-y-2.5">
                <Globe className="h-8 w-8 stroke-[1.5] text-[#D7DC9C]" />
                <p className="font-serif text-lg font-bold text-white">
                  India &amp; Global Export
                </p>
                <p className="max-w-[220px] text-xs text-[#F7F7EF]/80">
                  25–50 kg bulk sacks &amp; resealable retail packs
                </p>
              </div>
            </div>
          </Container>

          {/* Bottom Wave into #F7F7EF Cream Craft Section */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -bottom-px h-10 w-full sm:h-14"
          >
            <path
              d="M0,26 C320,68 720,4 1120,38 C1280,52 1380,44 1440,30 L1440,70 L0,70 Z"
              fill="#F7F7EF"
            />
          </svg>
        </div>
      </section>

      {/* 2. Warm Cream Craft & Sourcing Split Band */}
      <section className="bg-[#F7F7EF] py-16 text-[#183F20] sm:py-20">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Overlapping Photo Collage (Different Photos) */}
            <div className="relative lg:col-span-6">
              <div className="ml-auto w-[88%] overflow-hidden rounded-2xl shadow-lg">
                <img
                  src="/images/process-dehydration.jpg"
                  alt="Controlled dehydration of farm-fresh vegetables"
                  className="h-72 w-full object-cover sm:h-80"
                />
              </div>
              <div className="absolute -bottom-6 left-0 w-36 overflow-hidden rounded-xl border-4 border-[#F7F7EF] shadow-xl sm:w-44">
                <img
                  src="/images/about-ddgs-grain.jpg"
                  alt="Golden Corn and Rice DDGS granules in burlap sack"
                  className="h-28 w-full object-cover sm:h-32"
                />
              </div>
            </div>

            {/* Right Real Craft Copy + 2 Spec Icons */}
            <div className="space-y-5 pt-4 lg:col-span-6 lg:pt-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#245C28]">
                Our Craft &amp; Sourcing
              </p>
              <h2 className="font-serif text-3xl font-bold leading-tight text-[#183F20] sm:text-4xl">
                Clean Farms to Consistent Supply
              </h2>
              <p className="text-sm leading-relaxed text-stone-600">
                Through controlled dehydration and fine milling, we preserve
                natural color, aroma, and nutritional value without artificial
                additives—giving food processors, feed mills, and households
                dependable ingredients in every batch.
              </p>

              <div className="grid grid-cols-2 gap-6 border-t border-stone-200/80 pt-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#245C28]/10 text-[#245C28]">
                    <Leaf className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#183F20]">
                      100% Pure Origin
                    </p>
                    <p className="mt-0.5 text-[11px] text-stone-600">
                      Single-ingredient powders &amp; DDGS
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#245C28]/10 text-[#245C28]">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#183F20]">
                      80–100 Mesh Grade
                    </p>
                    <p className="mt-0.5 text-[11px] text-stone-600">
                      Low moisture &amp; batch tested
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Deep Forest Collection Showcase Band */}
      <section className="bg-[#102616] py-16 text-white sm:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-4 lg:col-span-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E2B448]">
                Our Collection
              </p>
              <h2 className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
                Core Ingredient Selection
              </h2>
              <p className="text-xs leading-relaxed text-[#F7F7EF]/80 sm:text-sm">
                From fine dehydrated vegetable powders for spice blends to
                nutrient-rich DDGS for dairy, poultry, and aquaculture feed.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E2B448]/60 px-5 py-2.5 text-xs font-semibold text-[#E2B448] transition-colors hover:bg-[#E2B448] hover:text-[#183F20]"
                >
                  View All Products
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right 3-Column Photo Cards */}
            <div className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
              {CORE_COLLECTION.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#16331D] transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="h-52 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="font-serif text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E2B448]">
                      {item.subtitle}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Warm Cream Arched Pillars Band */}
      <section className="bg-[#F7F7EF] py-16 text-[#183F20] sm:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-4 lg:col-span-5">
              <h2 className="font-serif text-3xl font-bold leading-tight text-[#183F20] sm:text-4xl">
                Our Supply Standards
              </h2>
              <p className="text-sm leading-relaxed text-stone-600">
                Every shipment is handled with clean sourcing, gentle
                dehydration, and moisture-barrier packaging—ready for Indian
                retail shelves and global import ports.
              </p>
              <div className="pt-2">
                <Link
                  href="/quality"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-6 py-3 text-xs font-bold text-[#183F20] shadow-xs transition-colors hover:bg-[#183F20] hover:text-white sm:text-sm"
                >
                  View Quality Standards
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right 3 Arch-Topped Photo Cards */}
            <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:col-span-7">
              {ARCH_PILLARS.map((arch) => (
                <div
                  key={arch.label}
                  className="group relative h-56 overflow-hidden rounded-t-full rounded-b-xl shadow-md sm:h-72"
                >
                  <img
                    src={arch.image}
                    alt={arch.alt}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#183F20]/85 via-transparent to-transparent" />
                  <span className="absolute inset-x-0 bottom-4 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                    {arch.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 5. Dark Editorial Markets Split Band */}
      <section className="bg-[#0F1E13] text-white">
        <div className="grid items-center lg:grid-cols-12">
          <div className="h-72 sm:h-88 lg:col-span-6 lg:h-[380px]">
            <img
              src="/images/wholesale-packaging.jpg"
              alt="Bulk 25–50 kg sacks and export-ready pallets"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="space-y-4 px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E2B448]">
              India &amp; Global Markets
            </p>
            <h2 className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
              Built for B2B &amp; B2C Buyers
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#F7F7EF]/80">
              Whether you are ordering resealable home kitchen packs across
              India or container-load exports with FOB/CIF documentation,
              AVSHDH ORGANICS delivers reliable, batch-consistent supply.
            </p>
            <div className="pt-2">
              <Link
                href="/wholesale#quote-form"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#E2B448] hover:text-white"
              >
                Request a Bulk Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Soft Olive-Gold Action Strip Flowing into #F7F7EF Footer */}
      <section className="bg-gradient-to-r from-[#D5DC7A] via-[#DFDF8E] to-[#C8D16B] py-12 text-[#183F20] sm:py-14">
        <Container className="text-center">
          <h2 className="font-serif text-2xl font-bold text-[#183F20] sm:text-3xl">
            Partner with AVSHDH ORGANICS
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-xs text-[#183F20]/80 sm:text-sm">
            Get bulk wholesale pricing, export specifications, or order pure
            vegetable powders directly online.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/wholesale#quote-form"
              className="inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-xs font-bold text-[#F7F7EF] shadow-sm transition-colors hover:bg-[#245C28] sm:text-sm"
            >
              Request Bulk Quote
              <ArrowRight className="h-4 w-4 text-[#E2B448]" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-[#183F20] shadow-xs transition-colors hover:bg-[#F7F7EF] sm:text-sm"
            >
              Shop Retail Packs
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
