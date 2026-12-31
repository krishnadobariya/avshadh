import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Container } from "@/components/ui/Container";

const PROCESS_STEPS = [
  { step: "01", title: "Raw Material Selection", detail: "Careful procurement and visual sorting of farm produce and grain co-products." },
  { step: "02", title: "Cleaning & Dehydration", detail: "Controlled washing, slicing, and low-temperature dehydration to preserve natural aroma." },
  { step: "03", title: "Precision Milling", detail: "Consistent mesh sizing tailored for retail packs or industrial food formulations." },
  { step: "04", title: "Moisture-Sealed Packing", detail: "Packed in food-grade liners and export-ready sacks for domestic and international transit." },
];

const QUALITY_POINTS = [
  "Batch-level moisture and particle-size checks",
  "Clean-label ingredients without unnecessary fillers",
  "Food-grade multi-layer packaging for shelf stability",
  "Traceable lot documentation for bulk shipments",
];

export function ProcessAndQualitySection() {
  return (
    <section className="border-y border-stone-200 bg-white py-16">
      <Container className="space-y-16">
        {/* Our Process */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
                Our Process
              </p>
              <h2 className="mt-1 text-3xl font-bold text-[#183F20]">
                From Harvest to Fine Ingredient Powder
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-stone-200 bg-[#F7F7EF]/70 p-5"
                >
                  <span className="text-xs font-bold tracking-widest text-[#C6A64B]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-[#183F20]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <Link
              href="/process"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245C28] hover:underline"
            >
              Explore our full process
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-stone-200 shadow-md">
              <img
                src="/images/process-dehydration.jpg"
                alt="Dehydration and sorting of onion, tomato, garlic, and ginger"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Quality Assurance */}
        <div className="rounded-2xl border border-[#245C28]/15 bg-[#F7F7EF] p-8 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#245C28]">
                Quality Assurance
              </p>
              <h2 className="text-2xl font-bold text-[#183F20] sm:text-3xl">
                Consistent Standards Across Every Batch
              </h2>
              <p className="text-sm leading-relaxed text-stone-700">
                Every shipment—whether a domestic order or an international bulk
                container—is checked for purity, texture, and protective packaging
                integrity.
              </p>
              <Link
                href="/quality"
                className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-[#245C28] hover:underline"
              >
                Read our quality approach
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              {QUALITY_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 rounded-xl bg-white p-4 text-sm text-stone-800 shadow-xs"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
