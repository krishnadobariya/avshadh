"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Leaf, PackageCheck, Wheat } from "lucide-react";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";

export function SupplyDivisionSwitcher({ products = null }) {
  const [activeTab, setActiveTab] = useState("ddgs");

  const catalog =
    Array.isArray(products) && products.length > 0
      ? products
      : AVSHDH_PRODUCT_RANGE;

  const powderProducts = catalog.filter(
    (item) => !item.slug?.toLowerCase().includes("ddgs")
  );
  const ddgsProducts = catalog.filter((item) =>
    item.slug?.toLowerCase().includes("ddgs")
  );

  return (
    <div className="space-y-8">
      {/* Header + Interactive Division Pill Switcher */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#245C28]">
            Select Supply Division
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-bold text-[#183F20] sm:text-4xl">
            Cattle Feed (DDGS) or{" "}
            <span className="text-[#245C28]">Dehydrated Powders</span>
          </h2>
        </div>

        {/* Sleek Segmented Switcher */}
        <div className="inline-flex rounded-full border border-[#183F20]/15 bg-white p-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("ddgs")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all ${
              activeTab === "ddgs"
                ? "bg-[#183F20] text-[#F7F7EF] shadow-sm"
                : "text-stone-600 hover:text-[#183F20]"
            }`}
          >
            <Wheat className="h-3.5 w-3.5 text-[#E2B448]" />
            01 · Cattle Feed (DDGS)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("powders")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all ${
              activeTab === "powders"
                ? "bg-[#183F20] text-[#F7F7EF] shadow-sm"
                : "text-stone-600 hover:text-[#183F20]"
            }`}
          >
            <Leaf className="h-3.5 w-3.5 text-[#E2B448]" />
            02 · {powderProducts.length} Powders
          </button>
        </div>
      </div>

      {/* Active Interactive Stage */}
      {activeTab === "ddgs" ? (
        <div className="grid overflow-hidden rounded-[32px] bg-[#183F20] text-white shadow-2xl lg:grid-cols-12">
          <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2B448]">
                <Wheat className="h-3.5 w-3.5" />
                Cattle &amp; Livestock Nutrition
              </span>
              <h3 className="mt-4 font-serif text-3xl font-bold text-white">
                Corn DDGS &amp; Rice DDGS
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F7F7EF]/85">
                High-protein Distillers Dried Grains with Solubles supplied for
                dairy farms, cattle feed mills, poultry, and aquaculture buyers
                in 50 kg PP sacks and container loads.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#E2B448]">
                    Varieties
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    Corn DDGS &amp; Rice DDGS
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#E2B448]">
                    Packing
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    50 kg PP Sacks &amp; Bulk
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#quote-form"
                className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-6 py-3 text-xs font-bold text-[#183F20] shadow-md transition-colors hover:bg-white"
              >
                Order Bulk DDGS (Quote Form)
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/ddgs-supplier"
                className="text-xs font-semibold text-[#E2B448] hover:underline"
              >
                View DDGS Specs →
              </Link>
            </div>
          </div>

          <div className="relative h-72 sm:h-88 lg:col-span-6 lg:h-auto">
            <img
              src="/images/about-ddgs-grain.jpg"
              alt="Golden Corn and Rice DDGS in burlap sack"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      ) : (
        <div className="grid overflow-hidden rounded-[32px] border border-[#245C28]/15 bg-white text-[#183F20] shadow-2xl lg:grid-cols-12">
          <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3EAE0] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#245C28]">
                <Leaf className="h-3.5 w-3.5" />
                {powderProducts.length} Dehydrated &amp; Spray-Dried Varieties
              </span>
              <h3 className="mt-4 font-serif text-3xl font-bold text-[#183F20]">
                Vegetable, Fruit &amp; Botanical Powders
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                Available in 80–100 mesh and spray-dried grades in 25 kg bulk
                sacks and retail pouches. Click any variety to pre-fill your quote:
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {powderProducts.map((item) => (
                  <Link
                    key={item.id || item.slug || item.name}
                    href={`/wholesale?product=${encodeURIComponent(item.name)}#quote-form`}
                    className="rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-3 py-1 text-[11px] font-semibold text-[#183F20] transition-colors hover:border-[#183F20] hover:bg-[#183F20] hover:text-white"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
              {ddgsProducts.length > 0 ? (
                <p className="mt-4 text-[11px] text-stone-500">
                  Also supplying {ddgsProducts.map((d) => d.name).join(" & ")} in bulk 50 kg PP sacks.
                </p>
              ) : null}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/products#full-range"
                className="inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-xs font-bold text-[#F7F7EF] shadow-md transition-colors hover:bg-[#245C28]"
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
          </div>

          <div className="relative h-72 sm:h-88 lg:col-span-5 lg:h-auto">
            <img
              src="/images/prod-garlic-onion-ginger.jpg"
              alt="Dehydrated garlic, onion, and ginger powders"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      )}
    </div>
  );
}
