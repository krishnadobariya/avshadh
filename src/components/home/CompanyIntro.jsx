import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";

function CornerPetalWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 text-black/[0.045]"
      fill="currentColor"
    >
      <path d="M50 50 C50 22, 72 10, 82 28 C92 46, 70 54, 50 50 Z" />
      <path d="M50 50 C78 50, 90 72, 72 82 C54 92, 46 70, 50 50 Z" />
      <path d="M50 50 C50 78, 28 90, 18 72 C8 54, 30 46, 50 50 Z" />
      <path d="M50 50 C22 50, 10 28, 28 18 C46 8, 54 30, 50 50 Z" />
    </svg>
  );
}

export function CompanyIntro() {
  return (
    <section
      id="company-intro"
      className="border-b border-stone-200/80 bg-white py-16 sm:py-20"
    >
      <Container>
        {/* Top Split Header Row */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#245C28]">
              About AVSHDH ORGANICS
            </p>
            <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#183F20] sm:text-4xl">
              Trusted Supply for Food Manufacturers, Pharma, Cosmetics, Hotels &amp; Cattle Feed.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-sm leading-relaxed text-stone-600">
              We supply pure dehydrated onion, tomato, garlic, ginger, fruit,
              and botanical powders along with high-protein corn and rice DDGS
              for food manufacturers, cosmetic brands, pharmaceutical &amp;
              nutraceutical companies, hotels, and feed mills.
            </p>
            <Link
              href="/about"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#245C28] hover:underline"
            >
              Learn more about us
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Staggered 4x2 Bento Grid (matching reference layout with real specs) */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Row 1, Col 1: Pure & Natural */}
          <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl bg-[#FAF4D8] p-6 text-[#183F20] shadow-2xs">
            <CornerPetalWatermark />
            <div>
              <p className="font-serif text-4xl font-bold tracking-tight">
                100%
              </p>
              <p className="mt-1 text-xs font-semibold text-stone-700">
                Pure &amp; Natural
              </p>
            </div>
            <p className="relative z-10 text-xs leading-relaxed text-stone-700">
              No added fillers, artificial colors, or preservatives in our
              dehydrated powders.
            </p>
          </div>

          {/* Row 1, Col 2: Breathing Spacer on Desktop */}
          <div className="hidden lg:block" aria-hidden="true" />

          {/* Row 1, Col 3: Mesh Size */}
          <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl bg-[#FBEBE6] p-6 text-[#183F20] shadow-2xs">
            <CornerPetalWatermark />
            <div>
              <p className="font-serif text-4xl font-bold tracking-tight">
                80–100
              </p>
              <p className="mt-1 text-xs font-semibold text-stone-700">
                Fine Mesh Size
              </p>
            </div>
            <p className="relative z-10 text-xs leading-relaxed text-stone-700">
              Finely milled onion, tomato, garlic, and ginger powders ready for
              cooking and blending.
            </p>
          </div>

          {/* Row 1, Col 4: Photo 1 (Dehydrated Powders) */}
          <div className="min-h-[210px] overflow-hidden rounded-2xl border border-stone-200/70 bg-white shadow-2xs">
            <img
              src="/images/hero-ingredients.jpg"
              alt="Dehydrated vegetable powders in bowls"
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Row 2, Col 1: Photo 2 (Bulk Wholesale Packaging) */}
          <div className="min-h-[210px] overflow-hidden rounded-2xl border border-stone-200/70 bg-white shadow-2xs">
            <img
              src="/images/wholesale-packaging.jpg"
              alt="Wholesale export sacks of DDGS and bulk ingredients"
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Row 2, Col 2: Packaging Range */}
          <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl bg-[#E8F4E5] p-6 text-[#183F20] shadow-2xs">
            <CornerPetalWatermark />
            <div>
              <p className="font-serif text-4xl font-bold tracking-tight">
                25–50 kg
              </p>
              <p className="mt-1 text-xs font-semibold text-stone-700">
                Bulk &amp; Export Sacks
              </p>
            </div>
            <p className="relative z-10 text-xs leading-relaxed text-stone-700">
              Moisture-proof bulk bags for food, cosmetic, pharmaceutical,
              nutraceutical, and hotel buyers.
            </p>
          </div>

          {/* Row 2, Col 3: Breathing Spacer on Desktop */}
          <div className="hidden lg:block" aria-hidden="true" />

          {/* Row 2, Col 4: Supply Channels */}
          <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl bg-[#E6F2F6] p-6 text-[#183F20] shadow-2xs">
            <CornerPetalWatermark />
            <div>
              <p className="font-serif text-4xl font-bold tracking-tight">
                Bulk &amp; Export
              </p>
              <p className="mt-1 text-xs font-semibold text-stone-700">
                India &amp; Worldwide
              </p>
            </div>
            <p className="relative z-10 text-xs leading-relaxed text-stone-700">
              Serving domestic buyers, wholesale traders, and global importers.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
