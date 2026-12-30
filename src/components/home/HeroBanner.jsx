"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Search,
  ShoppingBag,
} from "lucide-react";

const SHOWCASE_SLIDES = [
  {
    id: "powders",
    label: "Dehydrated Powders",
    sub: "Onion · Tomato · Garlic · Ginger",
    href: "/vegetable-powder-supplier",
    image: "/images/hero-ingredients.jpg",
  },
  {
    id: "ddgs",
    label: "DDGS Feed",
    sub: "Corn & Rice DDGS · 28–45% Protein",
    href: "/ddgs-supplier",
    image: "/images/wholesale-packaging.jpg",
  },
  {
    id: "process",
    label: "Hygienic Dehydration",
    sub: "Moisture-Controlled · Export Grade",
    href: "/our-process",
    image: "/images/process-dehydration.jpg",
  },
];

export function HeroBanner() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const current = SHOWCASE_SLIDES[activeSlide];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <section className="relative overflow-hidden bg-[#F7F7EF]">
      <div className="relative grid min-h-[560px] w-full lg:min-h-[600px] lg:grid-cols-12">
        {/* LEFT COLUMN: Cream canvas with full-bleed curved green dome & decorative accents */}
        <div className="relative z-10 flex items-center px-5 py-12 sm:px-10 lg:col-span-7 lg:py-16 lg:pl-16 lg:pr-10 xl:pl-24">
          {/* Top-right decorative dot grid on cream canvas (matching reference) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-14 top-8 hidden grid-cols-7 gap-2 lg:grid"
          >
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-[#245C28]/70"
              />
            ))}
          </div>

          {/* Full-bleed organic curved green dome */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-4 top-8 rounded-tl-[120px] rounded-tr-[260px] rounded-br-[220px] bg-gradient-to-br from-[#245C28] via-[#1E4F22] to-[#143518] sm:right-10 sm:top-10 sm:rounded-tl-[160px] sm:rounded-tr-[320px] lg:right-8 lg:top-10 lg:rounded-tl-[180px] lg:rounded-tr-[360px] lg:rounded-br-[240px]"
          />

          {/* Decorative bottom-left cream wave cutout */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 90"
            className="pointer-events-none absolute bottom-0 left-0 z-10 h-14 w-56 sm:h-16 sm:w-64"
            preserveAspectRatio="none"
          >
            <path
              d="M0,25 C80,0 160,55 240,75 C270,82 295,88 320,90 L0,90 Z"
              fill="#F7F7EF"
            />
          </svg>

          {/* Decorative outline triple chevrons on left edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-0.5 text-white/35 sm:flex lg:left-5"
          >
            <ChevronDown className="h-5 w-5 rotate-180" />
            <ChevronDown className="h-5 w-5 rotate-180" />
            <ChevronDown className="h-5 w-5 rotate-180" />
          </div>

          {/* Content inside the green dome (all original content preserved) */}
          <div className="relative z-20 max-w-xl pl-2 pr-4 text-white sm:pl-8 lg:pl-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E2B448] sm:text-xs">
              India · Global Export · B2B &amp; B2C
            </p>

            <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              Pure Ingredients,
              <br />
              <span className="text-[#F5E7B2]">Naturally Crafted</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F7F7EF]/90 sm:text-base">
              AVSHDH ORGANICS supplies DDGS, dehydrated onion, tomato, garlic,
              and ginger powders for B2B wholesale buyers, international
              importers, and domestic retail kitchens.
            </p>

            {/* Unified Command Search Dock */}
            <div className="mt-6 max-w-md">
              <form
                action="/shop"
                method="GET"
                className="flex items-center rounded-2xl bg-white/95 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.2)] ring-1 ring-white/40 transition focus-within:ring-2 focus-within:ring-[#E2B448]"
              >
                <span className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7F7EF] text-[#245C28]">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  name="q"
                  placeholder="Search DDGS, onion powder, tomato powder..."
                  className="w-full bg-transparent px-3 py-1.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 cursor-pointer rounded-xl bg-[#183F20] px-4 py-2 text-xs font-bold text-[#F7F7EF] transition-colors hover:bg-[#245C28] sm:text-sm"
                >
                  Search
                </button>
              </form>
            </div>

            {/* Dual Channel Action Cards (B2B + B2C) */}
            <div className="mt-5 grid max-w-md grid-cols-1 gap-2.5 pb-4 sm:grid-cols-2">
              <Link
                href="/wholesale#quote-form"
                className="group flex items-center justify-between rounded-2xl bg-[#E2B448] px-4 py-3 text-[#143518] shadow-lg transition-all hover:bg-[#F5E7B2]"
              >
                <div className="leading-tight">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#143518]/75">
                    B2B Wholesale
                  </span>
                  <span className="mt-0.5 block text-xs font-extrabold sm:text-[13px]">
                    Request B2B Quote
                  </span>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#143518] text-[#E2B448] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>

              <Link
                href="/shop"
                className="group flex items-center justify-between rounded-2xl border border-white/25 bg-[#122D15]/75 px-4 py-3 text-white backdrop-blur-md transition-all hover:border-[#E2B448]/70 hover:bg-[#122D15]"
              >
                <div className="leading-tight">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#E2B448]">
                    Direct Retail
                  </span>
                  <span className="mt-0.5 block text-xs font-bold sm:text-[13px]">
                    Shop Online (B2C)
                  </span>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E2B448] transition-colors group-hover:bg-[#E2B448] group-hover:text-[#143518]">
                  <ShoppingBag className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Curved-edge full-bleed photography (Auto-switching Powders & DDGS) */}
        <div className="relative min-h-[320px] overflow-hidden lg:col-span-5 lg:min-h-full">
          {/* Smooth curved cream crescent divider on the left edge of the photo */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden h-full w-24 lg:block"
          >
            <path
              d="M0,0 L72,0 C18,170 18,430 92,600 L0,600 Z"
              fill="#F7F7EF"
            />
          </svg>

          {/* Auto-cycling photography */}
          <img
            key={current.id}
            src={current.image}
            alt={current.label}
            className="animate-hero-fade h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111713]/75 via-transparent to-black/15" />

          {/* Subtle floating switcher card at bottom-right of photo */}
          <div
            className="absolute bottom-12 right-5 z-20 flex flex-col items-end gap-2 sm:bottom-14"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <Link
              href={current.href}
              className="group inline-flex items-center gap-3 rounded-2xl border border-white/25 bg-[#131C16]/85 px-4 py-2.5 text-white shadow-xl backdrop-blur-md transition hover:border-[#E2B448]"
            >
              <div>
                <p className="text-xs font-bold text-[#E2B448]">
                  {current.label}
                </p>
                <p className="text-[11px] text-stone-200">{current.sub}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#E2B448] transition-transform group-hover:translate-x-0.5" />
            </Link>

            {/* Slide dots */}
            <div className="flex items-center gap-1.5 pr-1">
              {SHOWCASE_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show ${slide.label}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2 cursor-pointer rounded-full transition-all ${
                    activeSlide === idx
                      ? "w-6 bg-[#E2B448]"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scalloped Organic Cloud-Wave Bottom Edge (matching reference) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px z-20 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="h-10 w-full sm:h-14"
        >
          <path
            d="M0,36 C28,12 68,14 90,38 C118,8 178,12 204,42 C230,22 272,22 296,42 C332,6 404,10 434,42 C464,18 518,18 544,44 C580,10 650,14 680,44 C706,18 756,18 784,42 C822,6 894,10 924,42 C954,18 1008,20 1034,44 C1070,10 1142,14 1170,44 C1202,16 1262,16 1290,42 C1324,8 1396,10 1440,38 L1440,72 L0,72 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
    </section>
  );
}
