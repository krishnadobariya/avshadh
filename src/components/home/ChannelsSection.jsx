import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";

export function ChannelsSection() {
  return (
    <section className="relative overflow-hidden border-b border-stone-200/80 bg-white py-16 sm:py-20">
      <Container className="relative">
        {/* Left-Aligned Header matching reference */}
        <div className="relative z-10 mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A64B]">
            Supply Channels
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#183F20] sm:text-4xl">
            Order in Bulk or for Your Home Kitchen
          </h2>
        </div>

        <div className="relative">
          {/* Large Soft Organic Sage Circles Behind Cards (matching reference) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-12 hidden h-72 w-72 rounded-full bg-[#245C28]/20 lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 right-6 hidden h-80 w-80 rounded-full bg-[#245C28]/20 lg:block"
          />

          {/* 3-Card Clean Rectangular Row */}
          <div className="relative z-10 grid items-stretch gap-6 md:grid-cols-3 lg:gap-7">
            {/* Card 1: Crisp White Framed Photo Card */}
            <div className="relative flex flex-col rounded-2xl border border-stone-200/70 bg-white p-4 shadow-[0_12px_30px_rgba(24,63,32,0.08)] transition-transform duration-300 hover:-translate-y-1">
              <div className="h-64 w-full overflow-hidden rounded-xl bg-[#F7F7EF] sm:h-72">
                <img
                  src="/images/hero-ingredients.jpg"
                  alt="AVSHDH ORGANICS pure dehydrated powders and DDGS"
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>

            {/* Card 2: Deep Forest Green B2B Card with Botanical Leaf Sprig */}
            <div className="relative flex flex-col justify-between rounded-2xl bg-[#183F20] p-7 text-white shadow-[0_12px_30px_rgba(24,63,32,0.14)] transition-transform duration-300 hover:-translate-y-1">
              {/* Botanical Leaf Sprig Accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="pointer-events-none absolute -left-5 -top-6 h-14 w-14 text-[#245C28] drop-shadow-sm"
                fill="currentColor"
              >
                <path d="M32 54 C30 34, 22 18, 10 10 C24 12, 34 24, 34 46 Z" />
                <path
                  d="M34 52 C38 34, 46 20, 56 14 C48 28, 42 40, 34 52 Z"
                  fill="#4B7B4E"
                />
              </svg>

              <div>
                <span className="inline-block h-0.5 w-8 rounded-full bg-[#E2B448]" />
                <h3 className="mt-4 font-serif text-2xl font-bold leading-snug text-white">
                  Global Export &amp; B2B Supply
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#F7F7EF]/85">
                  25–50 kg bulk sacks and metric-ton orders of DDGS and
                  dehydrated vegetable powders with FOB/CIF export support.
                </p>
              </div>

              <div className="mt-6">
                <Link
                  href="/wholesale"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] shadow-xs transition-colors hover:bg-[#F5E7B2]"
                >
                  Request Quote
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 3: Soft Sage Tint B2C Retail Card with Botanical Leaf Sprig */}
            <div className="relative flex flex-col justify-between rounded-2xl border border-[#245C28]/15 bg-[#E4ECE0] p-7 text-[#183F20] shadow-[0_12px_30px_rgba(24,63,32,0.08)] transition-transform duration-300 hover:-translate-y-1">
              {/* Botanical Leaf Sprig Accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="pointer-events-none absolute -right-4 -top-6 h-14 w-14 text-[#245C28] drop-shadow-sm"
                fill="currentColor"
              >
                <path d="M24 54 C28 32, 38 16, 52 10 C44 26, 36 42, 24 54 Z" />
                <path
                  d="M22 50 C16 36, 12 24, 14 14 C22 24, 24 38, 22 50 Z"
                  fill="#6E946F"
                />
              </svg>

              <div>
                <span className="inline-block h-0.5 w-8 rounded-full bg-[#C6A64B]" />
                <h3 className="mt-4 font-serif text-2xl font-bold leading-snug text-[#183F20]">
                  B2C Retail (India)
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-700">
                  Resealable home kitchen packs of pure onion, tomato, garlic,
                  and ginger powders with transparent INR pricing and pan-India
                  delivery.
                </p>
              </div>

              <div className="mt-6">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#183F20] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#245C28]"
                >
                  Shop Online
                  <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
