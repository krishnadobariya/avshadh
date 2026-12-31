import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Leaf } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getProducts } from "@/services/products.service";

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Clean Farm Sourcing",
    description:
      "Direct sourcing of fresh onion, tomato, garlic, ginger, and high-protein corn & rice DDGS.",
    image: "/images/hero-ingredients.jpg",
    imgPos: "object-[22%_45%]",
    offset: "lg:mt-44",
  },
  {
    step: "2",
    title: "Controlled Dehydration",
    description:
      "Low-moisture drying (< 5%) to lock in natural aroma, color, and nutrients.",
    image: "/images/process-dehydration.jpg",
    imgPos: "object-center",
    offset: "lg:mt-28",
  },
  {
    step: "3",
    title: "Fine Milling & Testing",
    description:
      "Sieved to 80–100 mesh and checked every batch for purity, moisture, and protein.",
    image: "/images/hero-ingredients.jpg",
    imgPos: "object-[78%_40%]",
    offset: "lg:mt-14",
  },
  {
    step: "4",
    title: "Bulk & Export Dispatch",
    description:
      "Packed in moisture-proof 25–50 kg export sacks and food-grade multi-wall bags.",
    image: "/images/wholesale-packaging.jpg",
    imgPos: "object-center",
    offset: "lg:mt-0",
  },
];

async function FeaturedProductsContent() {
  await connection();
  const { data, error, isConfigured } = await getProducts();

  if (isConfigured && !error && data.length > 0) {
    return (
      <div className="border-y border-stone-200 bg-[#F7F7EF]/60 py-16">
        <Container className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
                Live Catalog
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#183F20]">
                Featured Products
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245C28] hover:underline"
            >
              Open Retail Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ProductGrid
            products={data.slice(0, 6)}
            error={error}
            isConfigured={isConfigured}
          />
        </Container>
      </div>
    );
  }

  /* 4-Step Ascending Botanical Work Process (matching reference layout) */
  return (
    <div className="relative w-full overflow-hidden border-y border-stone-200/80 bg-[#F7F7EF] py-16 sm:py-24">
      {/* Subtle Bottom-Right Organic Curve & Floating Leaves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 180"
        className="pointer-events-none absolute bottom-0 right-0 hidden h-44 w-96 text-[#245C28]/10 lg:block"
        fill="currentColor"
      >
        <path d="M420,180 L420,20 C320,25 220,115 60,180 Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="animate-float-badge pointer-events-none absolute bottom-10 right-24 hidden h-12 w-12 text-[#245C28]/25 lg:block"
        fill="currentColor"
      >
        <path d="M8 40 C12 20, 26 8, 42 6 C38 24, 26 36, 8 40 Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        style={{ animationDelay: "1.2s" }}
        className="animate-float-badge pointer-events-none absolute bottom-24 right-10 hidden h-9 w-9 text-[#C6A64B]/40 lg:block"
        fill="currentColor"
      >
        <path d="M6 34 C9 16, 22 6, 35 5 C32 20, 22 31, 6 34 Z" />
      </svg>

      <Container className="relative z-10">
        {/* Top-Left Section Header */}
        <div className="max-w-lg lg:mb-[-60px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#245C28] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-xs">
            <Leaf className="h-3 w-3 text-[#E2B448]" />
            Our Work Process
          </span>

          <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#183F20] sm:text-4xl">
            How We Deliver Pure Ingredients Every Batch
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            From sourcing at trusted Indian farms to moisture-controlled
            dehydration and sealed dispatch.
          </p>

          <Link
            href="/our-process"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#245C28] hover:underline"
          >
            Explore Our Process
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 4 Ascending Circular Steps + Curved Connector Arcs */}
        <div className="relative mt-12 lg:mt-4">
          {/* Desktop Curved Green Connector Path Behind Circles */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 320"
            fill="none"
            className="pointer-events-none absolute inset-x-0 top-12 hidden h-64 w-full lg:block"
          >
            <path
              d="M 150 230 Q 290 155, 450 175 T 750 120 T 1050 65"
              stroke="#245C28"
              strokeOpacity="0.35"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
          </svg>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className={`group flex flex-col items-center text-center ${item.offset}`}
              >
                {/* Circular Photo Medallion with Botanical Ring & Number Badge */}
                <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-2 border-dashed border-[#245C28]/25 p-2 transition-transform duration-300 group-hover:scale-105">
                  <div className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-white shadow-lg">
                    <img
                      src={item.image}
                      alt={item.title}
                      className={`h-full w-full object-cover ${item.imgPos}`}
                    />
                  </div>
                  <span className="absolute -bottom-2.5 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-[#183F20] text-xs font-bold text-[#E2B448] shadow-md">
                    {item.step}
                  </span>
                </div>

                {/* Step Copy */}
                <h3 className="mt-6 text-base font-bold text-[#183F20]">
                  {item.title}
                </h3>
                <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}

export function FeaturedProductsSection() {
  return (
    <section className="w-full">
      <Suspense
        fallback={
          <div className="py-16">
            <Container>
              <LoadingState label="Loading featured products..." />
            </Container>
          </div>
        }
      >
        <FeaturedProductsContent />
      </Suspense>
    </section>
  );
}
