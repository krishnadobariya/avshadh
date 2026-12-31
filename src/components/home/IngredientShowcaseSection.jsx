import Link from "next/link";
import { ArrowRight, Layers, Sparkles, Sprout, Sun, Wheat } from "lucide-react";
import { Container } from "@/components/ui/Container";

const INGREDIENTS = [
  {
    id: "ddgs",
    icon: Wheat,
    name: "DDGS",
    spec: "Coarse Granular · 50 kg PP",
    description:
      "High-protein corn and rice DDGS supplied for dairy, poultry, and aquaculture feed across India and export markets.",
    href: "/ddgs-supplier",
  },
  {
    id: "onion",
    icon: Layers,
    name: "Onion Powder",
    spec: "80–100 Mesh · 25 kg Bulk",
    description:
      "Fine dehydrated red and white onion powder with natural aroma for food manufacturers, spice blends, sauces, and hotels.",
    href: "/onion-powder-supplier",
  },
  {
    id: "tomato",
    icon: Sun,
    name: "Tomato Powder",
    spec: "Spray-Dried · Moisture-Proof",
    description:
      "Free-flowing, vibrant tomato powder ideal for instant soups, snacks, pasta sauces, and culinary seasonings.",
    href: "/tomato-powder-supplier",
  },
  {
    id: "garlic",
    icon: Sprout,
    name: "Garlic Powder",
    spec: "80–100 Mesh · Pure Clove",
    description:
      "Uniformly milled garlic powder suited for food manufacturers, dry rubs, marinades, instant noodles, and commercial catering.",
    href: "/garlic-powder-supplier",
  },
  {
    id: "ginger",
    icon: Sparkles,
    name: "Ginger Powder",
    spec: "Fine Milled · Retail & Bulk",
    description:
      "Warm, aromatic dehydrated ginger root powder crafted for beverage mixes, spice blends, bakery, and retail packs.",
    href: "/vegetable-powder-supplier",
  },
];

export function IngredientShowcaseSection() {
  return (
    <section className="border-b border-stone-200/80 bg-[#F7F7EF] py-16 sm:py-20">
      <Container>
        {/* Top Split Header (flush with left and right edges of the 5-card grid) */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#245C28]">
              Our Core Supply Line
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold leading-tight tracking-tight text-[#183F20] sm:text-4xl">
              Pure Ingredients Built For{" "}
              <span className="text-[#245C28]">Real Demand</span>
            </h2>
          </div>

          <div className="max-w-md lg:text-right">
            <p className="text-sm leading-relaxed text-stone-600">
              From high-protein DDGS to finely milled vegetable &amp; botanical
              powders, we supply food manufacturers, cosmetic brands,
              pharmaceutical &amp; nutraceutical companies, and hotels.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 lg:justify-end">
              <Link
                href="/wholesale#quote-form"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245C28] hover:underline"
              >
                Request Bulk Quote
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#183F20] px-4 py-2 text-xs font-semibold text-[#F7F7EF] transition-colors hover:bg-[#245C28]"
              >
                View All Products
                <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
              </Link>
            </div>
          </div>
        </div>

        {/* 5-Column Clean White Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {INGREDIENTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="group flex h-full flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#245C28]/35 hover:shadow-md"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#245C28]/10 text-[#245C28] transition-colors group-hover:bg-[#183F20] group-hover:text-[#E2B448]">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="text-base font-bold text-[#183F20]">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#C6A64B]">
                    {item.spec}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>

                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#245C28] transition-colors group-hover:text-[#183F20]"
                >
                  Learn More
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Full 15-Powder Range Quick Strip */}
        <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#183F20]/10 bg-white px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-stone-600">
            <span className="font-bold text-[#183F20]">Also Available:</span>{" "}
            White &amp; Red Onion, Garlic (Regular &amp; Grade A+), Aamchur,
            SD Orange, Amla, SD Mango, Sweet Potato, Potato (Regular &amp; Grade A+),
            Moringa, and Raw Banana (Grade A+) Powders.
          </p>
          <Link
            href="/products#full-range"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#245C28] hover:text-[#183F20]"
          >
            See All 17 Products
            <ArrowRight className="h-3.5 w-3.5 text-[#C6A64B]" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
