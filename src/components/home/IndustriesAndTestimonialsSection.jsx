"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  PackageCheck,
  ShoppingBag,
  UtensilsCrossed,
  Wheat,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

const INDUSTRIES = [
  {
    icon: UtensilsCrossed,
    title: "Food Manufacturers",
    text: "Snack seasonings, spice blends, sauces, and ready-to-eat food processors.",
    image: "/images/hero-ingredients.jpg",
    imgPos: "object-center",
    href: "/vegetable-powder-supplier",
  },
  {
    icon: Wheat,
    title: "Animal Feed & DDGS",
    text: "High-protein corn and rice DDGS for dairy, poultry, and aqua feed mills.",
    image: "/images/wholesale-packaging.jpg",
    imgPos: "object-left",
    href: "/ddgs-supplier",
  },
  {
    icon: PackageCheck,
    title: "Hotels & Catering (HoReCa)",
    text: "Bulk 25–50 kg sacks for hotels, commercial catering, and global importers.",
    image: "/images/process-dehydration.jpg",
    imgPos: "object-center",
    href: "/wholesale",
  },
  {
    icon: Leaf,
    title: "Cosmetic, Pharma & Nutraceuticals",
    text: "Pure botanical, fruit, and herbal powders for cosmetic, pharmaceutical, and nutraceutical companies.",
    image: "/images/hero-ingredients.jpg",
    imgPos: "object-[75%_35%]",
    href: "/products",
  },
];

const FEEDBACK_ITEMS = [
  {
    icon: UtensilsCrossed,
    role: "Food Processing Buyer",
    category: "Dehydrated Onion & Garlic",
    quote:
      "Consistent aroma and fine mesh texture in our dehydrated onion and garlic powder shipments.",
  },
  {
    icon: Wheat,
    role: "Feed Formulation Partner",
    category: "Bulk Corn & Rice DDGS",
    quote:
      "Responsive communication and reliable bulk DDGS coordination for our domestic mill.",
  },
  {
    icon: ShoppingBag,
    role: "Retail Customer",
    category: "Cosmetic, Pharma & Nutraceuticals",
    quote:
      "Clean, convenient vegetable powders that save prep time without losing natural flavor.",
  },
];

export function IndustriesAndTestimonialsSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeFeedback = FEEDBACK_ITEMS[activeIdx];

  const handlePrev = () =>
    setActiveIdx((prev) => (prev - 1 + FEEDBACK_ITEMS.length) % FEEDBACK_ITEMS.length);
  const handleNext = () =>
    setActiveIdx((prev) => (prev + 1) % FEEDBACK_ITEMS.length);

  return (
    <div>
      {/* Industries Served (Botanical Sage Staggered Cards matching reference) */}
      <section className="relative overflow-hidden bg-[#F7F7EF] py-16 sm:py-20">
        <Container>
          {/* Left-Aligned Two-Tone Editorial Header */}
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#245C28]/80">
              Applications
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-[#183F20] sm:text-4xl">
              Industries{" "}
              <span className="italic font-semibold text-[#245C28]">
                Served
              </span>
            </h2>
          </div>

          {/* 4 Staggered Soft-Sage Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:pb-8">
            {INDUSTRIES.map((ind, idx) => {
              const Icon = ind.icon;
              const isStaggered = idx % 2 === 1;
              const useWhiteAccent = idx === 0 || idx === 3;
              return (
                <Link
                  key={ind.title}
                  href={ind.href}
                  className={`group relative flex min-h-[215px] flex-col justify-between overflow-hidden rounded-2xl bg-[#DCE5D5] p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:bg-[#D2DEC9] hover:shadow-md ${
                    isStaggered ? "lg:translate-y-7" : ""
                  }`}
                >
                  {/* Top Title & Description */}
                  <div className="relative z-10 max-w-[88%]">
                    <h3 className="font-serif text-xl font-bold text-[#183F20]">
                      {ind.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-stone-700">
                      {ind.text}
                    </p>
                  </div>

                  {/* Subtle Bottom-Right Botanical / Industry Silhouette */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-3 -right-3 transition-transform duration-500 group-hover:scale-110 ${
                      useWhiteAccent ? "text-white/90" : "text-[#245C28]/85"
                    }`}
                  >
                    <Icon className="h-28 w-28 stroke-[1.25]" />
                  </div>

                  {/* Subtle Bottom-Left Arrow Hint */}
                  <span className="relative z-10 mt-6 inline-flex items-center gap-1 text-xs font-semibold text-[#245C28] opacity-80 transition-opacity group-hover:opacity-100">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Centered Green Action Button matching reference */}
          <div className="mt-12 flex justify-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#245C28] px-8 py-3 text-xs font-bold tracking-wide text-white shadow-sm transition-colors hover:bg-[#183F20] sm:text-sm"
            >
              View All Products
              <ArrowRight className="h-4 w-4 text-[#E2B448]" />
            </Link>
          </div>
        </Container>
      </section>

      {/* Split Overlapping Editorial Testimonial Showcase (matching reference) */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl">
            <div className="grid min-h-[420px] lg:grid-cols-12">
              {/* Left Dark-Forest Photo Backdrop with Oversized Quote Mark */}
              <div className="relative min-h-[220px] overflow-hidden bg-[#183F20] p-8 sm:p-10 lg:col-span-7">
                <img
                  src="/images/process-dehydration.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#183F20]/90 via-[#183F20]/75 to-[#122E17]/95" />

                {/* Oversized Decorative White Quote Mark (top-left) */}
                <span
                  aria-hidden="true"
                  className="relative z-10 block font-serif text-7xl font-bold leading-none text-white/90 sm:text-8xl"
                >
                  &ldquo;
                </span>
              </div>

              {/* Right Clean White Column with Brand Logo & Visual */}
              <div className="relative flex flex-col justify-between bg-[#F7F7EF] p-6 sm:p-8 lg:col-span-5">
                <div className="flex items-center justify-end">
                  <img
                    src={siteConfig.logoPath}
                    alt={`${siteConfig.name} Logo`}
                    className="h-10 w-auto object-contain"
                  />
                </div>
                <div className="mt-4 overflow-hidden rounded-2xl border-4 border-white shadow-md lg:h-64">
                  <img
                    src="/images/hero-ingredients.jpg"
                    alt="AVSHDH ORGANICS dehydrated powders and DDGS"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Overlapping White Testimonial Card Spanning Across Seam */}
            <div className="relative z-20 mx-4 -mt-20 mb-6 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-[0_20px_50px_rgba(24,63,32,0.14)] sm:mx-8 sm:p-8 lg:absolute lg:bottom-8 lg:left-8 lg:right-auto lg:m-0 lg:w-[66%] lg:p-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C6A64B]">
                Buyer Perspectives
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#183F20] sm:text-3xl">
                Testimonials
              </h2>

              <div key={activeFeedback.role} className="animate-hero-fade mt-4">
                <p className="text-sm leading-relaxed text-stone-700 sm:text-base">
                  &ldquo;{activeFeedback.quote}&rdquo;
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 pt-4">
                  <div>
                    <p className="text-sm font-bold text-[#183F20]">
                      {activeFeedback.role}
                    </p>
                    <p className="text-xs font-medium text-[#245C28]">
                      {activeFeedback.category}
                    </p>
                  </div>

                  {/* Prev / Next Arrows */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous testimonial"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-[#F7F7EF] text-[#183F20] transition-colors hover:border-[#245C28] hover:bg-[#183F20] hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next testimonial"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-[#F7F7EF] text-[#183F20] transition-colors hover:border-[#245C28] hover:bg-[#183F20] hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Contact CTA (Compact Sweeping Wave & Organic Grass Feature connected to Footer) */}
      <section className="relative bg-white pt-4 sm:pt-6">
        <div className="relative">
          {/* Top Layered Translucent Waves */}
          <div className="relative -mb-px leading-none">
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 100"
              preserveAspectRatio="none"
              className="h-12 w-full sm:h-16"
            >
              <path
                d="M0,76 C260,8 640,8 1040,56 C1240,80 1360,86 1440,80 L1440,100 L0,100 Z"
                fill="#245C28"
                fillOpacity="0.16"
              />
              <path
                d="M0,86 C300,18 680,18 1080,64 C1250,84 1365,88 1440,84 L1440,100 L0,100 Z"
                fill="#245C28"
                fillOpacity="0.32"
              />
              <path
                d="M0,94 C330,30 720,30 1100,72 C1265,88 1375,92 1440,88 L1440,100 L0,100 Z"
                fill="#245C28"
              />
            </svg>
          </div>

          {/* Compact Main Wave Body (seamless #245C28 with no horizontal seam) */}
          <div className="relative bg-[#245C28] py-6 text-white sm:py-8">
            <Container className="relative z-10">
              <div className="grid items-center gap-6 lg:grid-cols-12">
                {/* Left Copy & Actions */}
                <div className="space-y-3 lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-[#183F20]/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2B448]">
                    <Leaf className="h-3 w-3" />
                    Start Your Order
                  </span>

                  <h2 className="font-serif text-2xl font-bold leading-snug text-white sm:text-3xl">
                    Ready to Source{" "}
                    <span className="text-[#E2B448]">
                      from AVSHDH ORGANICS?
                    </span>
                  </h2>

                  <p className="max-w-lg text-xs leading-relaxed text-[#F7F7EF]/85 sm:text-sm">
                    Request a bulk B2B or export quotation, or shop our retail
                    packs online.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="/wholesale#quote-form"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] shadow-sm transition-colors hover:bg-[#F7F7EF] sm:text-sm"
                    >
                      Request a Quote
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#183F20] sm:text-sm"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>

                {/* Right Compact Organic Pebble-Shaped Grass Photo */}
                <div className="relative flex justify-center lg:col-span-5 lg:-mt-10 lg:justify-end">
                  <div className="relative h-44 w-52 sm:h-48 sm:w-60">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-2 rounded-[58%_42%_48%_52%/44%_56%_44%_56%] border border-[#E2B448]/45 bg-[#183F20]/25"
                    />
                    <div className="relative h-full w-full overflow-hidden rounded-[58%_42%_48%_52%/44%_56%_44%_56%] border-[3px] border-white/90 shadow-xl">
                      <img
                        src="/images/organic-grass-field.jpg"
                        alt="Lush green organic grass and agricultural herb field"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Container>
          </div>

          {/* Compact Sweeping Curve Connecting Directly Into #0E2513 Forest Footer */}
          <div className="relative -mt-px bg-[#245C28] leading-none">
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 64"
              preserveAspectRatio="none"
              className="h-8 w-full sm:h-12"
            >
              <path
                d="M0,12 C360,60 780,58 1440,10 L1440,64 L0,64 Z"
                fill="#0E2513"
              />
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
