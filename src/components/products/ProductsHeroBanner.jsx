"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/Container";

const HERO_SLIDES = [
  {
    eyebrow: "Welcome to Our Land · Indian Farms",
    title: "Pure Organic Powders Every Day",
    badge: "17 Varieties · 80–100 Mesh & Spray-Dried",
    productLabel: "SD Orange & Mango Powders",
    mainImage: "/images/prod-fruits-powder.jpg",
    miniImage: "/images/single-aamchur.jpg",
    bgClass: "from-[#FCE3CE] via-[#FDF0E3] to-[#F7D7BC]",
  },
  {
    eyebrow: "Welcome to Our Land · Farm to Powder",
    title: "Fresh Harvests, Milled Purely",
    badge: "25–50 kg Bulk Sacks & Retail Pouches",
    productLabel: "Vine-Ripened SD Tomato Powder",
    mainImage: "/images/prod-tomato-powder.jpg",
    miniImage: "/images/single-garlic.jpg",
    bgClass: "from-[#F9DCD8] via-[#FCECE9] to-[#F3C8C2]",
  },
  {
    eyebrow: "Welcome to Our Land · Feed & Food",
    title: "High-Protein DDGS & Botanicals",
    badge: "Corn & Rice DDGS · India & Global Export",
    productLabel: "Golden Corn & Rice DDGS",
    mainImage: "/images/about-ddgs-grain.jpg",
    miniImage: "/images/single-ginger.jpg",
    bgClass: "from-[#EFEAD2] via-[#F7F4E4] to-[#E5DEC0]",
  },
];

export function ProductsHeroBanner() {
  const [activeIdx, setActiveIdx] = useState(0);
  const slide = HERO_SLIDES[activeIdx];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () =>
    setActiveIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const handleNext = () =>
    setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-br ${slide.bgClass} pb-20 pt-28 text-[#183F20] transition-colors duration-500 sm:pb-24 sm:pt-32`}
    >
      {/* Background-Free Fruit & Vegetable Stickers (peeking from outer edges) */}
      {/* Top-Left: Sliced Ripe Orange Sticker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 top-24 z-10 hidden -rotate-12 md:block"
      >
        <svg
          viewBox="0 0 120 120"
          className="animate-float-badge h-28 w-28 drop-shadow-xl"
        >
          <circle cx="60" cy="60" r="48" fill="#F28C28" />
          <circle cx="60" cy="60" r="41" fill="#FFF3D6" />
          <circle cx="60" cy="60" r="36" fill="#FFA73B" />
          <path d="M60 24 L60 96 M24 60 L96 60 M34 34 L86 86 M86 34 L34 86" stroke="#FFF3D6" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="60" cy="60" r="5" fill="#FFF3D6" />
        </svg>
      </div>

      {/* Bottom-Left: Fresh Garlic Bulb Sticker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-6 bottom-16 z-10 hidden rotate-12 md:block"
      >
        <svg
          viewBox="0 0 120 120"
          style={{ animationDelay: "1.1s" }}
          className="animate-float-badge h-24 w-24 drop-shadow-xl"
        >
          <path d="M60 16 C64 28, 72 34, 84 44 C98 56, 100 84, 84 96 C74 104, 46 104, 36 96 C20 84, 22 56, 36 44 C48 34, 56 28, 60 16 Z" fill="#F7F2E7" />
          <path d="M60 22 C54 44, 46 72, 46 100" fill="none" stroke="#DDD2BE" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M60 22 C66 44, 74 72, 74 100" fill="none" stroke="#DDD2BE" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M60 22 L60 102" fill="none" stroke="#D5C8B0" strokeWidth="2" />
          <path d="M46 100 C54 106, 66 106, 74 100" fill="none" stroke="#C6B497" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>

      {/* Top-Right: Vine-Ripened Tomato Sticker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 top-24 z-10 hidden rotate-12 md:block"
      >
        <svg
          viewBox="0 0 120 120"
          style={{ animationDelay: "0.7s" }}
          className="animate-float-badge h-28 w-28 drop-shadow-xl"
        >
          <ellipse cx="60" cy="66" rx="42" ry="36" fill="#D93829" />
          <ellipse cx="46" cy="54" rx="12" ry="7" transform="rotate(-25 46 54)" fill="#F16A5E" opacity="0.65" />
          <path d="M60 32 C52 24, 40 26, 34 34 C44 34, 52 36, 58 40 C56 46, 50 50, 44 54 C54 50, 60 46, 62 40 C66 46, 74 50, 82 52 C74 44, 70 40, 66 36 C74 32, 82 32, 88 28 C78 24, 68 26, 60 32 Z" fill="#245C28" />
          <path d="M60 32 L63 18" stroke="#183F20" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>

      {/* Bottom-Right: Raw Green Mango Sticker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 bottom-16 z-10 hidden -rotate-12 md:block"
      >
        <svg
          viewBox="0 0 120 120"
          style={{ animationDelay: "1.6s" }}
          className="animate-float-badge h-24 w-24 drop-shadow-xl"
        >
          <path d="M58 22 C82 22, 98 44, 94 72 C90 94, 70 104, 52 100 C36 96, 26 80, 32 62 C36 48, 38 22, 58 22 Z" fill="#4E8C3B" />
          <path d="M46 42 C52 34, 64 32, 72 38" fill="none" stroke="#85BD6B" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <path d="M58 22 C60 14, 68 12, 78 14 C70 22, 64 24, 58 22 Z" fill="#183F20" />
        </svg>
      </div>

      {/* Left & Right Carousel Controls */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous featured product"
        className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#183F20]/20 bg-white/75 text-[#183F20] shadow-xs backdrop-blur-xs transition-colors hover:bg-white sm:left-6"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next featured product"
        className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#183F20]/20 bg-white/75 text-[#183F20] shadow-xs backdrop-blur-xs transition-colors hover:bg-white sm:right-6"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <Container className="relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Copy + Floating Mini Product Accent */}
          <div className="relative space-y-4 px-6 lg:col-span-6 lg:px-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#245C28]">
              {slide.eyebrow}
            </p>

            <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#183F20] sm:text-5xl">
              {slide.title}
            </h1>

            <div>
              <span className="inline-block rounded-lg bg-[#183F20] px-4 py-1.5 text-xs font-bold text-[#E2B448] shadow-xs">
                {slide.badge}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="#full-range"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-[#183F20] shadow-md transition-colors hover:bg-[#183F20] hover:text-white"
              >
                Shop Now
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/wholesale#quote-form"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#183F20] underline underline-offset-4 hover:text-[#245C28]"
              >
                Request Bulk Quote
              </Link>
            </div>

            {/* Small Floating Circular Secondary Product Accent */}
            <div className="hidden items-center gap-3 pt-4 sm:flex">
              <div className="h-20 w-20 overflow-hidden rounded-full border-4 border-white shadow-lg">
                <img
                  src={slide.miniImage}
                  alt="Pure single-origin powder"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#183F20] shadow-2xs">
                100% Pure · Zero Fillers
              </span>
            </div>
          </div>

          {/* Right Botanical Leaf + Circular Halo Product Showcase */}
          <div className="relative flex justify-center lg:col-span-6">
            <div className="relative flex h-72 w-72 items-center justify-center sm:h-88 sm:w-88">
              {/* Soft White Halo */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-white/40"
              />

              {/* Botanical Leaf Silhouettes Behind Product */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 120"
                className="pointer-events-none absolute -left-8 bottom-4 h-36 w-36 -rotate-12 text-[#245C28]/85 drop-shadow-md"
                fill="currentColor"
              >
                <path d="M18 106 C18 62, 46 22, 98 12 C94 60, 66 96, 18 106 Z" />
                <path
                  d="M22 102 L86 24"
                  stroke="#E2B448"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 120 120"
                className="pointer-events-none absolute -right-8 top-6 h-36 w-36 rotate-12 text-[#183F20]/80 drop-shadow-md"
                fill="currentColor"
              >
                <path d="M102 106 C102 62, 74 22, 22 12 C26 60, 54 96, 102 106 Z" />
                <path
                  d="M98 102 L34 24"
                  stroke="#E2B448"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              {/* Main Product Spotlight Frame */}
              <div className="relative z-10 h-60 w-60 overflow-hidden rounded-full border-[6px] border-white bg-white shadow-2xl sm:h-72 sm:w-72">
                <img
                  src={slide.mainImage}
                  alt={slide.productLabel}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Floating Product Name Tag */}
              <span className="absolute -bottom-2 z-20 rounded-full border border-[#183F20]/15 bg-white px-4 py-1.5 text-xs font-bold text-[#183F20] shadow-lg">
                {slide.productLabel}
              </span>
            </div>
          </div>
        </div>
      </Container>

      {/* Playful Organic Drip-Wave Bottom Edge Flowing into #FFFFFF Section */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-px z-20 h-14 w-full sm:h-20"
      >
        <path
          d="M0,45 C30,45 45,82 80,82 C115,82 120,38 160,38 C200,38 210,74 250,74 C290,74 300,26 340,26 C380,26 390,78 435,78 C480,78 495,42 540,42 C585,42 600,84 645,84 C690,84 705,34 750,34 C795,34 810,76 855,76 C900,76 915,28 960,28 C1005,28 1020,82 1065,82 C1110,82 1125,40 1170,40 C1215,40 1230,78 1275,78 C1320,78 1335,32 1380,32 C1410,32 1425,54 1440,54 L1440,100 L0,100 Z"
          fill="#FFFFFF"
        />
      </svg>
    </section>
  );
}
