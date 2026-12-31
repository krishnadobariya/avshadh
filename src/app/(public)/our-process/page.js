import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ClipboardList,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProcessVideoCard } from "@/components/process/ProcessVideoCard";
import {
  getProcessCategories,
  getPublishedProcessVideos,
} from "@/services/process.service";

export const metadata = {
  title: "Our Partner-Sourced Supply Process",
  description:
    "How AVSHDH ORGANICS sources fresh DDGS and dehydrated vegetable & fruit powders from vetted manufacturing partners, verifies lab quality, and delivers across India and global markets.",
};

const PARTNER_STAGES = [
  {
    slug: "ddgs-sourcing-and-supply",
    step: "01",
    title: "Enquiry & Requirement Mapping",
    badge: "B2B & B2C",
    Icon: ClipboardList,
    summary:
      "Share your required product (DDGS or dehydrated/spray-dried powders), quantity, preferred pack size, and delivery city or port. Our trade desk matches your order to the right partner facility.",
    highlights: ["Custom grade & mesh selection", "24-hour quotation turnaround"],
  },
  {
    slug: "vegetable-powder-production",
    step: "02",
    title: "Vetted Partner Sourcing",
    badge: "Direct From Manufacturers",
    Icon: Building2,
    summary:
      "Instead of holding aging warehouse inventory, we procure directly on demand from audited Indian partner distilleries (for Maize & Broken Rice DDGS) and certified dehydration & spray-drying plants.",
    highlights: ["Freshly processed batches", "Audited distillery & drying partners"],
  },
  {
    slug: "quality-inspection",
    step: "03",
    title: "Batch Quality & Lab Verification",
    badge: "COA & Spec Checked",
    Icon: ShieldCheck,
    summary:
      "Before dispatch, every partner lot is verified against strict specifications—moisture limits, 80–100 mesh uniformity, protein %, natural color/aroma, and low mycotoxin standards.",
    highlights: ["Batch-level quality checks", "FSSAI & export-ready documentation"],
  },
  {
    slug: "packaging",
    step: "04",
    title: "Moisture-Safe Packing & Labelling",
    badge: "Bulk & Retail",
    Icon: PackageCheck,
    summary:
      "Goods are hygienically packed at the partner facility into 50 kg PP bags (DDGS), 25 kg multi-wall kraft sacks with food-grade inner liners (B2B), or sealed pouches (B2C).",
    highlights: ["Moisture-barrier liners", "Custom bulk & retail pack sizes"],
  },
  {
    slug: "storage-and-dispatch",
    step: "05",
    title: "Pan-India & Global Export Dispatch",
    badge: "Tracked Delivery",
    Icon: Truck,
    summary:
      "We coordinate direct dispatch from the partner plant to your warehouse, farm, or export port—complete with carrier tracking, invoices, and responsive support until delivery.",
    highlights: ["Domestic road freight & container loads", "Live order & support tracking"],
  },
];

async function ProcessContent() {
  const [videosRes, categoriesRes] = await Promise.all([
    getPublishedProcessVideos(),
    getProcessCategories(),
  ]);

  const videos = videosRes.data || [];
  const categoriesBySlug = new Map(
    (categoriesRes.data || []).map((c) => [c.slug, c.id])
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        {PARTNER_STAGES.map((stage, idx) => {
          const Icon = stage.Icon;
          const catId = categoriesBySlug.get(stage.slug);
          const stageVideos = videos.filter(
            (v) =>
              v.process_categories?.slug === stage.slug ||
              (catId && v.process_category_id === catId)
          );
          const isLastOdd =
            PARTNER_STAGES.length % 2 === 1 && idx === PARTNER_STAGES.length - 1;

          return (
            <div
              key={stage.slug}
              className={`flex flex-col justify-between rounded-3xl border border-[#183F20]/10 bg-white p-6 shadow-xs transition-shadow hover:shadow-md sm:p-8 ${
                isLastOdd ? "lg:col-span-2" : ""
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#183F20] text-[#E2B448] shadow-xs">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6A64B]">
                        Stage {stage.step}
                      </span>
                      <h2 className="font-sans text-xl font-bold text-[#183F20]">
                        {stage.title}
                      </h2>
                    </div>
                  </div>

                  <span className="rounded-full bg-[#EEF2E6] px-3 py-1 text-xs font-bold text-[#183F20]">
                    {stage.badge}
                  </span>
                </div>

                <p className="mt-4 font-sans text-sm leading-relaxed text-stone-700 sm:text-[15px]">
                  {stage.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {stage.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-full border border-stone-200 bg-[#F9F9F4] px-3 py-1 text-xs font-medium text-[#183F20]"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              {stageVideos.length > 0 ? (
                <div className="mt-6 grid gap-4 border-t border-stone-100 pt-5 md:grid-cols-2">
                  {stageVideos.map((video) => (
                    <ProcessVideoCard key={video.id} video={video} />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Bottom CTA Banner */}
      <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#183F20] p-7 text-white shadow-lg sm:flex-row sm:items-center sm:p-10">
        <div className="max-w-xl space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#E2B448]">
            <Sparkles className="h-3.5 w-3.5" />
            Fresh Partner-Sourced Supply
          </span>
          <h2 className="font-sans text-2xl font-bold text-white sm:text-3xl">
            Ready to source DDGS or dehydrated powders?
          </h2>
          <p className="font-sans text-sm leading-relaxed text-[#F7F7EF]/85 sm:text-base">
            Submit your enquiry and we will coordinate directly with our vetted
            partner plants for a fast, verified quotation.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/wholesale#quote-form"
            className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-6 py-3 text-sm font-bold text-[#183F20] shadow-md transition-colors hover:bg-white"
          >
            Send Enquiry
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
          >
            View Products
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OurProcessPage() {
  return (
    <div className="bg-[#F9F9F4]">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#183F20] py-14 text-white sm:py-16">
        <img
          src="/images/process-dehydration.jpg"
          alt="Partner-sourced agricultural processing"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#183F20] via-[#183F20]/90 to-[#183F20]/75"
        />

        <Container className="relative z-10">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E2B448]">
              Partner-Sourced Supply Model
            </span>
            <h1 className="font-sans text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              How We Source, Verify &amp;{" "}
              <span className="text-[#E2B448]">Deliver</span>
            </h1>
            <p className="font-sans text-sm leading-relaxed text-[#F7F7EF]/90 sm:text-base">
              AVSHDH ORGANICS partners directly with audited Indian distilleries
              and certified dehydration manufacturers—ensuring every order of DDGS
              and fruit/vegetable powder is freshly sourced, quality-checked, and
              dispatched reliably without stale middleman stock.
            </p>
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <Suspense fallback={<LoadingState label="Loading process details..." />}>
          <ProcessContent />
        </Suspense>
      </Container>
    </div>
  );
}
