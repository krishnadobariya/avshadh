import Link from "next/link";
import { ArrowRight, ChevronDown, Search, ShoppingBag } from "lucide-react";
import { Container } from "@/components/ui/Container";

const ORBIT_INGREDIENTS = [
  { label: "DDGS Feed", href: "/ddgs-supplier", pos: "left-6 top-20 hidden lg:inline-flex" },
  { label: "Onion Powder", href: "/onion-powder-supplier", pos: "right-8 top-24 hidden lg:inline-flex" },
  { label: "Tomato Powder", href: "/tomato-powder-supplier", pos: "left-12 bottom-28 hidden lg:inline-flex" },
  { label: "Garlic Powder", href: "/garlic-powder-supplier", pos: "right-12 bottom-28 hidden lg:inline-flex" },
];

export function HeroBanner() {
  return (
    <section className="relative flex min-h-[600px] items-center justify-center overflow-hidden bg-[#183F20] text-white sm:min-h-[660px]">
      {/* Full-bleed background photography */}
      <img
        src="/images/hero-ingredients.jpg"
        alt="AVSHDH ORGANICS dehydrated vegetable powders and DDGS ingredients"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Atmospheric vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#183F20]/60 via-[#183F20]/35 to-[#183F20]/75" />

      {/* Slow-rotating dashed botanical orbital ring */}
      <div
        aria-hidden="true"
        className="animate-orbit-slow pointer-events-none absolute -bottom-56 left-1/2 h-[680px] w-[680px] rounded-full border border-dashed border-[#C6A64B]/35 sm:h-[860px] sm:w-[860px]"
      />

      {/* Centered dark-green arch dome overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-1/2 h-[560px] w-[760px] -translate-x-1/2 rounded-t-full border-t border-x border-[#C6A64B]/50 bg-[#183F20]/78 shadow-[0_0_70px_rgba(24,63,32,0.85)] backdrop-blur-[3px] sm:h-[600px] sm:w-[920px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 left-1/2 h-[520px] w-[680px] -translate-x-1/2 rounded-t-full border-t border-x border-white/15 sm:h-[560px] sm:w-[840px]"
      />

      {/* Floating glassmorphic ingredient pills around the arch */}
      <Container className="relative z-10 flex flex-col items-center py-20 text-center">
        {ORBIT_INGREDIENTS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`absolute ${item.pos} items-center gap-2 rounded-full border border-[#C6A64B]/45 bg-[#183F20]/70 px-3.5 py-1.5 text-xs font-medium text-[#F7F7EF] shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-[#C6A64B] hover:bg-[#245C28]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C6A64B]" />
            {item.label}
          </Link>
        ))}

        <div className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#C6A64B]">
          <span className="h-px w-8 bg-[#C6A64B]/70" />
          <span>India · Global Export · B2B &amp; B2C</span>
          <span className="h-px w-8 bg-[#C6A64B]/70" />
        </div>

        <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white drop-shadow-sm sm:text-6xl">
          Pure Ingredients,
          <br />
          Naturally Crafted
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#F7F7EF]/90 sm:text-base">
          AVSHDH ORGANICS supplies DDGS, dehydrated onion, tomato, garlic, and
          ginger powders for B2B wholesale buyers, international importers, and
          domestic retail kitchens.
        </p>

        {/* Centered Pill Search Bar */}
        <form
          action="/shop"
          method="GET"
          className="mt-8 flex w-full max-w-xl items-center rounded-full bg-white p-1.5 shadow-2xl ring-1 ring-black/5"
        >
          <Search className="ml-3.5 h-4 w-4 shrink-0 text-stone-400" />
          <input
            type="text"
            name="q"
            placeholder="Search DDGS, onion powder, tomato powder..."
            className="w-full bg-transparent px-3 py-2 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-[#245C28] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#183F20] cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Secondary Channel Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 pb-10">
          <Link
            href="/wholesale#quote-form"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A64B]/60 bg-[#183F20]/75 px-4 py-1.5 text-xs font-semibold text-[#C6A64B] backdrop-blur-sm transition-colors hover:bg-[#245C28]"
          >
            Request B2B Quote
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Shop Online (B2C)
          </Link>
        </div>
      </Container>

      {/* Multi-layered organic wave + center scroll medallion */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          className="h-14 w-full sm:h-20"
        >
          {/* Back translucent sage-gold wave */}
          <path
            d="M0,36 C320,88 520,8 720,44 C920,80 1120,8 1440,36 L1440,96 L0,96 Z"
            fill="#245C28"
            fillOpacity="0.45"
          />
          {/* Foreground cream wave */}
          <path
            d="M0,56 C360,96 540,22 720,54 C900,86 1080,22 1440,56 L1440,96 L0,96 Z"
            fill="#F7F7EF"
          />
          {/* Gold accent hairline */}
          <path
            d="M0,56 C360,96 540,22 720,54 C900,86 1080,22 1440,56"
            fill="none"
            stroke="#C6A64B"
            strokeOpacity="0.8"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Centered floating scroll medallion */}
      <a
        href="#company-intro"
        aria-label="Scroll to explore"
        className="absolute bottom-3 left-1/2 z-20 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-[#C6A64B] bg-[#183F20] text-[#C6A64B] shadow-lg transition-transform hover:scale-110"
      >
        <ChevronDown className="h-4 w-4" />
      </a>
    </section>
  );
}
