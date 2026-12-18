import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Container } from "@/components/ui/Container";

const PILLARS = [
  {
    icon: Leaf,
    title: "Clean-Label Sourcing",
    text: "Focused on single-origin dehydrated vegetable powders, DDGS, and botanical ingredients.",
  },
  {
    icon: ShieldCheck,
    title: "Batch-Level Consistency",
    text: "Structured grading for mesh size, moisture control, and food-grade packaging.",
  },
  {
    icon: Truck,
    title: "Dual-Channel Fulfillment",
    text: "Serving both Indian retail households (B2C) and bulk commercial/export buyers (B2B).",
  },
];

export function CompanyIntro() {
  return (
    <section id="company-intro" className="border-b border-stone-200 bg-[#F7F7EF] py-16">
      <Container className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245C28]">
            About AVSHDH ORGANICS
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#183F20]">
            Built for Food Manufacturers, Feed Buyers &amp; Everyday Kitchens
          </h2>
          <p className="text-sm leading-relaxed text-stone-700 sm:text-base">
            We bridge Indian agricultural supply with modern food processing and retail
            demand—delivering consistent dehydrated powders and grain co-products
            backed by transparent specifications and responsive trade support.
          </p>
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245C28] hover:underline"
          >
            Learn more about us
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#245C28]/10 text-[#245C28]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-[#183F20]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
