"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Layers, Package, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

const INGREDIENTS = [
  {
    id: "ddgs",
    name: "DDGS",
    subtitle: "Distillers Dried Grains with Solubles",
    description:
      "Nutrient-rich grain co-product supplied for dairy, poultry, and aquaculture feed formulations across India and export markets.",
    forms: ["Coarse Granular", "Bulk Loose / 50kg PP"],
    channels: "B2B Wholesale & Export",
    href: "/ddgs-supplier",
    quoteProduct: "DDGS",
  },
  {
    id: "onion",
    name: "Onion Powder",
    subtitle: "Dehydrated Red & White Onion",
    description:
      "Fine-milled dehydrated onion powder offering consistent pungency and easy dispersion for spice blends, sauces, and home kitchens.",
    forms: ["80–100 Mesh Powder", "Retail Pouches & 25kg Bags"],
    channels: "B2B & B2C Retail",
    href: "/onion-powder-supplier",
    quoteProduct: "Dehydrated Onion Powder",
  },
  {
    id: "tomato",
    name: "Tomato Powder",
    subtitle: "Dehydrated & Spray-Dried",
    description:
      "Vibrant, free-flowing tomato powder designed for instant soup mixes, extruded snacks, pasta sauces, and culinary seasonings.",
    forms: ["Fine Free-Flowing Powder", "Moisture-Barrier Liner"],
    channels: "B2B & B2C Retail",
    href: "/tomato-powder-supplier",
    quoteProduct: "Dehydrated Tomato Powder",
  },
  {
    id: "garlic",
    name: "Garlic Powder",
    subtitle: "Dehydrated Garlic Clove Powder",
    description:
      "Aromatic, uniformly milled garlic powder for dry rubs, marinades, instant noodles, and everyday household cooking.",
    forms: ["80–100 Mesh Powder", "Gram / KG / MT"],
    channels: "B2B & B2C Retail",
    href: "/garlic-powder-supplier",
    quoteProduct: "Dehydrated Garlic Powder",
  },
  {
    id: "ginger",
    name: "Ginger Powder",
    subtitle: "Dehydrated Ginger Root",
    description:
      "Warm, aromatic ginger powder suited for beverage mixes, spice blends, bakery applications, and retail pantry packs.",
    forms: ["Fine Milled Powder", "Retail & Bulk Sacks"],
    channels: "B2B & B2C Retail",
    href: "/vegetable-powder-supplier",
    quoteProduct: "Dehydrated Ginger Powder",
  },
];

export function IngredientShowcaseSection() {
  const [activeId, setActiveId] = useState(INGREDIENTS[0].id);
  const active = INGREDIENTS.find((i) => i.id === activeId) || INGREDIENTS[0];

  return (
    <section className="bg-white py-16">
      <Container>
        <div className="overflow-hidden rounded-3xl border border-[#245C28]/15 bg-[#183F20] text-white shadow-xl">
          <div className="grid lg:grid-cols-12">
            {/* Left Selector Rail */}
            <div className="border-b border-white/10 p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0">
              <div className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
                <Sparkles className="h-3.5 w-3.5" />
                Interactive Ingredient Explorer
              </div>
              <h2 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                Explore Our Core Supply Line
              </h2>

              <div className="mt-6 space-y-2">
                {INGREDIENTS.map((item) => {
                  const isSelected = item.id === active.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#245C28] text-white ring-1 ring-[#C6A64B]/60"
                          : "bg-white/5 text-[#F7F7EF]/80 hover:bg-white/10"
                      }`}
                    >
                      <div>
                        <span className="block font-semibold">{item.name}</span>
                        <span className="text-xs text-[#F7F7EF]/65">
                          {item.subtitle}
                        </span>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform ${
                          isSelected ? "translate-x-0.5 text-[#C6A64B]" : "opacity-40"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Interactive Preview */}
            <div className="flex flex-col justify-between bg-gradient-to-br from-[#183F20] to-[#245C28]/80 p-6 sm:p-10 lg:col-span-7">
              <div className="space-y-5">
                <span className="inline-block rounded-full border border-[#C6A64B]/40 bg-[#183F20]/70 px-3 py-1 text-xs font-semibold text-[#C6A64B]">
                  {active.channels}
                </span>

                <h3 className="font-serif text-3xl font-semibold text-white sm:text-4xl">
                  {active.name}
                </h3>

                <p className="max-w-xl text-sm leading-relaxed text-[#F7F7EF]/90 sm:text-base">
                  {active.description}
                </p>

                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6A64B]">
                      <Layers className="h-4 w-4" />
                      Form &amp; Grade
                    </div>
                    <p className="mt-1.5 text-sm text-white">{active.forms[0]}</p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6A64B]">
                      <Package className="h-4 w-4" />
                      Packaging &amp; Units
                    </div>
                    <p className="mt-1.5 text-sm text-white">{active.forms[1]}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
                <Link
                  href={`/wholesale?product=${encodeURIComponent(active.quoteProduct)}#quote-form`}
                >
                  <Button variant="secondary">
                    Request B2B Quote
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href={active.href}>
                  <Button variant="cream">View Ingredient Page</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
