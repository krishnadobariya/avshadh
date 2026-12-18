import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";

const CATEGORIES = [
  {
    title: "Dehydrated Vegetable Powders",
    items: "Onion Powder, Tomato Powder, Garlic Powder, Ginger Powder",
    channel: "B2B & B2C",
  },
  {
    title: "Animal Feed & DDGS",
    items: "Rice & Corn Distillers Dried Grains with Solubles (DDGS)",
    channel: "B2B & Export",
  },
  {
    title: "Spices & Botanicals",
    items: "Culinary & industrial-grade dried spice and botanical powders",
    channel: "B2B & B2C",
  },
  {
    title: "Custom Bulk Blends",
    items: "Tailored mesh sizes, moisture specs, and private-label sacks",
    channel: "B2B Wholesale",
  },
];

export function ProductCategoriesSection() {
  return (
    <section className="py-16">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
              Core Portfolio
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#183F20]">
              Product Categories
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245C28] hover:underline"
          >
            View all categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              href="/products"
              className="group rounded-xl border border-stone-200 bg-white p-6 transition-all hover:border-[#245C28]/40 hover:shadow-md"
            >
              <span className="inline-block rounded-full bg-[#F7F7EF] px-2.5 py-0.5 text-xs font-semibold text-[#245C28]">
                {cat.channel}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-[#183F20] group-hover:text-[#245C28]">
                {cat.title}
              </h3>
              <p className="mt-2 text-sm text-stone-600">{cat.items}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
