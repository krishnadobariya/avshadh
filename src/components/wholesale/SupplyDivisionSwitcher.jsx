"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Leaf, PackageCheck, ShieldCheck, Wheat } from "lucide-react";

export function SupplyDivisionSwitcher({ products = [] }) {
  const catalog = Array.isArray(products) ? products : [];

  const powderProducts = catalog.filter(
    (item) => !item.slug?.toLowerCase().includes("ddgs")
  );
  const ddgsProducts = catalog.filter((item) =>
    item.slug?.toLowerCase().includes("ddgs")
  );

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="border-b border-[#183F20]/10 pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#183F20]/15 bg-white px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#245C28]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#E2B448]" />
          Global Export Divisions
        </span>
        <h2 className="mt-3 font-sans text-3xl font-bold tracking-tight text-[#183F20] sm:text-4xl">
          We Export Cattle Feed (DDGS) &amp;{" "}
          <span className="text-[#245C28]">Dehydrated Powders</span>
        </h2>
        <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-stone-600">
          Two dedicated export product lines—bulk animal feed (DDGS) and food-grade dehydrated &amp; spray-dried powders—dispatched worldwide from India.
        </p>
      </div>

      {/* Asymmetric Bento Showcase: Both Divisions in One Unified View */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 5 Cols: 01 · Cattle Feed (DDGS) — Dark Forest Bento */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-[32px] bg-[#183F20] text-white shadow-2xl lg:col-span-5">
          {/* Top Photo with Gradient Scrim */}
          <div className="relative h-56 w-full overflow-hidden sm:h-64">
            <img
              src="/images/about-ddgs-grain.jpg"
              alt="Golden Corn and Rice DDGS in burlap sack"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#183F20] via-[#183F20]/40 to-transparent" />
            <div className="absolute left-6 top-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B448] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#183F20] shadow-md">
                <Wheat className="h-3.5 w-3.5" />
                01 · Cattle Feed (DDGS)
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-6 p-6 pt-2 sm:p-8 sm:pt-2">
            <div>
              <h3 className="font-sans text-2xl font-bold text-white sm:text-3xl">
                DDGS (Animal Feed Grade)
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F7F7EF]/85">
                High-protein Distillers Dried Grains with Solubles for dairy
                farms, cattle feed mills, poultry, and aquaculture buyers.
              </p>

              {/* Glassmorphic Spec Tiles */}
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#E2B448]">
                    Varieties
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    Maize &amp; Broken Rice
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#E2B448]">
                    Packing
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    50 kg PP Sacks &amp; Bulk
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <a
                href="#quote-form"
                className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] shadow-md transition-colors hover:bg-white"
              >
                Order Bulk DDGS
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/ddgs-supplier"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E2B448] hover:underline"
              >
                View Specs
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right 7 Cols: 02 · Dehydrated Powders — Light Editorial Bento */}
        <div className="flex flex-col justify-between overflow-hidden rounded-[32px] border border-[#183F20]/12 bg-white text-[#183F20] shadow-2xl lg:col-span-7">
          {/* Top Split Banner */}
          <div className="grid items-center border-b border-[#183F20]/10 bg-[#F7F7EF]/60 sm:grid-cols-12">
            <div className="p-6 sm:col-span-7 sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3EAE0] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#245C28]">
                <Leaf className="h-3.5 w-3.5" />
                02 · Dehydrated Powders
              </span>
              <h3 className="mt-3.5 font-sans text-2xl font-bold text-[#183F20] sm:text-3xl">
                Dehydrated &amp; Spray-Dried Powders
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                80–100 mesh and spray-dried grades in 25 kg bulk bags &amp; retail
                pouches. Select any ingredient to pre-fill your quote:
              </p>
            </div>

            <div className="relative h-44 w-full overflow-hidden sm:col-span-5 sm:h-full">
              <img
                src="/images/prod-botanical-powders.jpg"
                alt="Dehydrated vegetable, fruit, and botanical powders"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Interactive Ingredient Index Grid */}
          <div className="flex flex-1 flex-col justify-between gap-6 p-6 sm:p-8">
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {powderProducts.map((item) => (
                <Link
                  key={item.id || item.slug || item.name}
                  href={`/wholesale?product=${encodeURIComponent(item.name)}#quote-form`}
                  className="group/chip flex items-center justify-between gap-2 rounded-xl border border-[#183F20]/10 bg-[#F9F9F4] px-3 py-2 text-xs font-semibold text-[#183F20] transition-all hover:-translate-y-0.5 hover:border-[#183F20] hover:bg-[#183F20] hover:text-white"
                >
                  <span className="truncate">{item.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#245C28] transition-colors group-hover/chip:text-[#E2B448]" />
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 pt-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/products#full-range"
                  className="inline-flex items-center gap-2 rounded-full bg-[#183F20] px-5 py-2.5 text-xs font-bold text-[#F7F7EF] shadow-md transition-colors hover:bg-[#245C28]"
                >
                  <PackageCheck className="h-3.5 w-3.5 text-[#E2B448]" />
                  Browse All Powders
                  <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
                </Link>
                <a
                  href="#quote-form"
                  className="text-xs font-semibold text-[#245C28] hover:underline"
                >
                  Request Bulk Powder Quote →
                </a>
              </div>
              {ddgsProducts.length > 0 ? (
                <p className="text-[11px] text-stone-500">
                  + {ddgsProducts.map((d) => d.name).join(" & ")}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
