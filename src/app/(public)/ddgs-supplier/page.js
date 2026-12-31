import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  Leaf,
  Package,
  Recycle,
  ShieldCheck,
  Sprout,
  Wheat,
} from "lucide-react";
import { SEO_LANDING_PAGES } from "@/config/seo-pages";
import { buildPageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

const page = SEO_LANDING_PAGES["ddgs-supplier"];

export async function generateMetadata() {
  return buildPageMetadata({
    path: page.path,
    title: page.metaTitle,
    description: page.metaDescription,
  });
}

const DDGS_SPECS = [
  { label: "Appearance / Form", value: "Rice: Medium Brown Powder / Maize (Corn): Yellowish Granular" },
  { label: "Raw Material", value: "Broken Rice / Maize (Corn)" },
  { label: "Grade Standard", value: "Feed Grade" },
  { label: "Moisture", value: "Rice: Max 10% / Maize: Max 12%" },
  { label: "Packaging Size", value: "50 Kg" },
  { label: "Packaging Type", value: "PP Bag" },
  { label: "Shelf Life", value: "6 Months" },
  { label: "Country of Origin", value: "Made in India" },
  { label: "Minimum Order Quantity", value: "30,000 Kg (30 MT) · Trial loads from 5 MT" },
];

const PRIMARY_APPLICATIONS = [
  {
    title: "Cattle Feed",
    description: "Enhances milk yield, energy intake, and promotes better overall herd health.",
  },
  {
    title: "Poultry Feed",
    description: "Supports balanced amino acid intake to improve egg production and growth rates.",
  },
  {
    title: "Aquaculture Feed",
    description: "Provides digestible protein and essential nutrients for fish and shrimp farming.",
  },
];

const QUALITY_POINTS = [
  "Concentrated protein content (varies cleanly by batch & grain source — Corn vs. Rice DDGS).",
  "Balanced amino acid profile for optimal livestock, poultry, and aqua health.",
  "Low mycotoxin levels verified through stringent batch quality checks.",
  "Hygienically processed, dried, and packed in 50 kg PP bags to preserve freshness.",
];

const SUSTAINABILITY_POINTS = [
  {
    title: "Zero Waste Circular Economy",
    detail: "Converts ethanol fermentation co-products into high-nutrient animal feed.",
  },
  {
    title: "Reduced Import Dependence",
    detail: "Supports Indian and regional feed mills with reliable domestic grain protein.",
  },
  {
    title: "Lower Carbon Footprint",
    detail: "Environmentally responsible protein source compared to synthetic feed additives.",
  },
];

const DDGS_FAQS = [
  {
    q: "What is DDGS and how is it produced?",
    a: "DDGS (Distillers Dried Grains with Solubles) is a high-nutrient co-product from grain-based ethanol production in which maize or broken rice is fermented, starch is removed, and the remaining nutrient-rich residues are dried with solubles.",
  },
  {
    q: "What are the key nutritional benefits of DDGS as an animal feed ingredient?",
    a: "DDGS offers a concentrated source of protein, fat, fiber, and minerals—often around three times the nutrient concentration of the original grain—making it an efficient protein and energy-rich feed for cattle, poultry, and aquaculture.",
  },
  {
    q: "What quality factors should buyers consider when sourcing DDGS?",
    a: "Nutrient levels (protein, amino acids, digestible phosphorus) depend on feedstock and drying methods. Buyers should review batch nutrient analysis, moisture limits (Max 10% for Rice / Max 12% for Maize), and mycotoxin checks.",
  },
  {
    q: "How does using DDGS support sustainability goals?",
    a: "By upcycling grain residuals from ethanol manufacturing, DDGS transforms agricultural by-products into high-value feed, reducing waste and lowering the overall environmental footprint.",
  },
];

export default function DdgsSupplierPage() {
  return (
    <div className="bg-[#F9F9F4]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#183F20] py-14 text-white sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#E2B448]/15 blur-3xl"
        />
        <Container className="relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E2B448]">
                <Wheat className="h-3.5 w-3.5" />
                {page.badge}
              </span>
              <h1 className="font-serif text-4xl font-bold leading-tight text-white sm:text-5xl">
                <span className="italic text-[#E2B448]">DDGS</span> (Distillers Dried Grains)
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#F7F7EF]/85 sm:text-base">
                High-quality Distillers Dried Grains with Solubles (DDGS) produced
                from Corn (Maize) and Broken Rice to boost animal nutrition,
                digestibility, and farm productivity—a cost-effective, sustainable
                feed ingredient for cattle, poultry, and aquaculture.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/wholesale?product=DDGS#quote-form"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-6 py-3 text-sm font-bold text-[#183F20] shadow-md transition-colors hover:bg-white"
                >
                  Request DDGS Quote
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/wholesale"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                >
                  Export &amp; Bulk Portal
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-[#E2B448]/30 bg-[#F7F7EF] p-1.5 shadow-xl">
                <div className="relative h-64 overflow-hidden rounded-2xl">
                  <img
                    src="/images/about-ddgs-grain.jpg"
                    alt="DDGS Distillers Dried Grains with Solubles"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#183F20]/90 px-3.5 py-1 text-[11px] font-bold text-[#E2B448]">
                    Feed Grade DDGS · 50 Kg PP Bag
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="space-y-10 py-10 sm:py-12">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Products", href: "/products" },
            { label: "DDGS Specifications", href: page.path },
          ]}
        />

        {/* Technical Specifications Table */}
        <section className="overflow-hidden rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-stone-100 bg-[#F7F7EF] px-6 py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183F20] text-[#E2B448]">
              <ClipboardList className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#183F20]">
                Technical Specifications
              </h2>
              <p className="text-xs text-stone-500">
                Standard feed-grade parameters for Corn (Maize) &amp; Broken Rice DDGS
              </p>
            </div>
          </div>

          <div className="grid divide-y divide-stone-100 sm:grid-cols-2 sm:divide-y-0">
            {DDGS_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="flex flex-col justify-between gap-1 border-b border-stone-100 px-6 py-4 sm:odd:border-r"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  {spec.label}
                </span>
                <span className="text-sm font-semibold text-[#183F20]">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Applications of DDGS */}
        <section className="space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2E6] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#183F20]">
              <Sprout className="h-3.5 w-3.5 text-[#245C28]" />
              Applications of DDGS
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#183F20] sm:text-3xl">
              Primary &amp; Secondary Feed Uses
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PRIMARY_APPLICATIONS.map((app) => (
              <div
                key={app.title}
                className="rounded-3xl border border-[#183F20]/10 bg-white p-6 shadow-xs"
              >
                <h3 className="font-serif text-lg font-bold text-[#183F20]">
                  {app.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {app.description}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#183F20]/10 bg-[#EEF2E6] px-5 py-4 text-sm text-[#183F20]">
            <Package className="h-4 w-4 shrink-0 text-[#245C28]" />
            <span>
              <strong>Secondary Uses:</strong> Ideal ingredient in feed premixes and
              supplements, and suitable for swine and other commercial livestock diets.
            </span>
          </div>
        </section>

        {/* Quality & Standards + Sustainability */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#183F20]/10 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#245C28]" />
              <h2 className="font-serif text-xl font-bold text-[#183F20]">
                Quality &amp; Standards
              </h2>
            </div>
            <ul className="mt-5 space-y-3">
              {QUALITY_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-stone-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-[#183F20] p-6 text-white shadow-xs sm:p-8">
            <div className="flex items-center gap-2.5">
              <Recycle className="h-5 w-5 text-[#E2B448]" />
              <h2 className="font-serif text-xl font-bold text-white">
                Sustainability Impact
              </h2>
            </div>
            <div className="mt-5 space-y-4">
              {SUSTAINABILITY_POINTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/15 bg-white/5 p-4"
                >
                  <p className="text-sm font-bold text-[#E2B448]">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#F7F7EF]/85">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="rounded-3xl border border-[#183F20]/10 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#245C28]" />
            <h2 className="font-serif text-2xl font-bold text-[#183F20]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {DDGS_FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-stone-200/80 bg-[#F9F9F4] p-5"
              >
                <h3 className="text-sm font-bold text-[#183F20]">{faq.q}</h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#C6A64B]/35 bg-[#F7F7EF] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#245C28]">
              <Leaf className="h-3.5 w-3.5" />
              Partner with AVSHDH ORGANICS
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#183F20]">
              Looking for consistent, sustainable DDGS supply?
            </h2>
          </div>
          <Link
            href="/wholesale?product=Corn%20DDGS#quote-form"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-sm font-bold text-[#F7F7EF] shadow-sm transition-colors hover:bg-[#245C28]"
          >
            Request Bulk Quote
            <ArrowRight className="h-4 w-4 text-[#E2B448]" />
          </Link>
        </section>
      </Container>
    </div>
  );
}
