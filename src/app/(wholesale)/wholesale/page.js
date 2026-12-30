import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Globe,
  Leaf,
  PackageCheck,
  Truck,
  Wheat,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { SupplyDivisionSwitcher } from "@/components/wholesale/SupplyDivisionSwitcher";
import { WholesaleEnquiryForm } from "@/components/wholesale/WholesaleEnquiryForm";
import { getProducts } from "@/services/products.service";
import { getCurrentUser } from "@/lib/auth";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  "use cache";
  return buildPageMetadata({
    path: "/wholesale",
    title: "Global Export & Bulk Supply",
    description:
      "Direct factory supply and international export of Corn & Rice DDGS cattle feed and 15+ dehydrated & spray-dried vegetable and fruit powders.",
  });
}

async function DynamicSupplyDivision() {
  await connection();
  const { data: products } = await getProducts({ channel: "wholesale" });
  const exportProducts =
    products && products.length > 0 ? products : AVSHDH_PRODUCT_RANGE;
  return <SupplyDivisionSwitcher products={exportProducts} />;
}

async function WholesaleContent({ searchParamsPromise }) {
  await connection();
  const params = await searchParamsPromise;
  const [{ data: products }, { profile }] = await Promise.all([
    getProducts({ channel: "wholesale" }),
    getCurrentUser(),
  ]);

  const exportProducts =
    products && products.length > 0 ? products : AVSHDH_PRODUCT_RANGE;

  return (
    <div id="quote-form" className="space-y-8">
      {/* Top 3-Step Simple Promise Bar */}
      <div className="grid gap-4 rounded-3xl border border-[#183F20]/10 bg-[#EEF2E6] p-5 sm:grid-cols-3 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#183F20] text-[#E2B448]">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#245C28]">
              Step 1
            </p>
            <p className="text-sm font-bold text-[#183F20]">Tell us what you need</p>
            <p className="mt-0.5 text-xs text-stone-600">
              Pick your product, quantity, and delivery city or port.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#183F20] text-[#E2B448]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#245C28]">
              Step 2
            </p>
            <p className="text-sm font-bold text-[#183F20]">Get price in 24 hours</p>
            <p className="mt-0.5 text-xs text-stone-600">
              We send you our best factory rate and lab quality report.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#183F20] text-[#E2B448]">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#245C28]">
              Step 3
            </p>
            <p className="text-sm font-bold text-[#183F20]">Fast, safe delivery</p>
            <p className="mt-0.5 text-xs text-stone-600">
              Packed in 25 kg or 50 kg bags and shipped anywhere in India or abroad.
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Quote Form + Live Summary */}
      <WholesaleEnquiryForm
        products={exportProducts}
        initialProduct={params?.product || ""}
        defaultProfile={profile}
      />
    </div>
  );
}

export default function WholesalePage({ searchParams }) {
  return (
    <div>
      {/* 1. Olive-Sage & Botanical Line-Art Parchment Card Hero with Textured Botanical Backdrop */}
      <section className="relative overflow-hidden bg-[#5C604B] py-12 text-[#183F20] sm:py-16">
        {/* Animated Forest Canopy & Live Export Route Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <img
            src="/images/footer-forest-canopy.jpg"
            alt=""
            className="animate-bg-drift h-full w-full scale-110 object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#2B3D24]/88 via-[#4B563F]/80 to-[#183F20]/90" />

          {/* Flowing Animated Export Route Lines */}
          <svg
            viewBox="0 0 1440 600"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full opacity-35"
          >
            <path
              d="M-40,460 C260,320 520,520 840,260 C1080,60 1280,220 1490,110"
              fill="none"
              stroke="#E2B448"
              strokeWidth="2"
              strokeDasharray="8 10"
              className="animate-dash-flow"
            />
            <path
              d="M-40,140 C300,260 620,60 960,320 C1180,480 1340,360 1490,420"
              fill="none"
              stroke="#F6EFD8"
              strokeWidth="1.5"
              strokeDasharray="6 12"
              className="animate-dash-flow"
            />
          </svg>

          <div className="animate-orbit-cw absolute -left-24 -top-24 h-80 w-80 rounded-full border border-dashed border-[#F6EFD8]/20" />
          <div className="animate-orbit-ccw absolute -bottom-28 -right-24 h-96 w-96 rounded-full border border-[#F6EFD8]/15" />
        </div>

        <Container className="relative z-10">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left Parchment Line-Art Card */}
            <div className="flex flex-col items-center justify-between rounded-[32px] bg-[#F6EFD8] px-7 py-10 text-center shadow-2xl sm:px-10 lg:col-span-5">
              {/* Hand-Drawn Botanical Line-Art SVG (Garlic, Tomato, Wheat & Botanical Sprig) */}
              <svg
                viewBox="0 0 260 190"
                className="mx-auto h-40 w-auto text-[#6C6F5A]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {/* Garlic Bulb */}
                <path d="M78 24 C81 36, 90 42, 102 52 C116 64, 118 90, 102 102 C92 110, 64 110, 54 102 C38 90, 40 64, 54 52 C66 42, 75 36, 78 24 Z" />
                <path d="M78 30 C72 52, 66 78, 66 106" />
                <path d="M78 30 C84 52, 90 78, 90 106" />
                <path d="M78 30 L78 108" />

                {/* Sliced Tomato */}
                <circle cx="166" cy="48" r="28" />
                <circle cx="166" cy="48" r="22" />
                <path d="M166 28 C162 42, 150 48, 146 48 M166 28 C170 42, 182 48, 186 48 M166 68 C162 54, 150 48, 146 48 M166 68 C170 54, 182 48, 186 48" />

                {/* Garlic Clove */}
                <path d="M110 132 C122 122, 134 110, 136 98 C142 110, 138 130, 124 138 C116 142, 108 138, 110 132 Z" />

                {/* Botanical Herb / Moringa Sprig */}
                <path d="M160 158 C176 132, 198 106, 224 82" />
                <path d="M174 138 C166 128, 166 118, 174 112 C180 120, 180 130, 174 138 Z" />
                <path d="M190 118 C182 108, 182 98, 190 92 C196 100, 196 110, 190 118 Z" />
                <path d="M186 126 C198 122, 208 126, 212 134 C202 136, 192 134, 186 126 Z" />
                <path d="M202 104 C214 100, 224 104, 228 112 C218 114, 208 112, 202 104 Z" />

                {/* Botanical Fruit & Leaves */}
                <path d="M46 132 C58 122, 74 120, 86 128 C74 138, 58 140, 46 132 Z" />
                <ellipse cx="98" cy="154" rx="14" ry="18" transform="rotate(-15 98 154)" />
                <circle cx="52" cy="154" r="9" />
                <circle cx="140" cy="78" r="5" />
              </svg>

              <div className="mt-4 space-y-2.5">
                <h1 className="font-serif text-3xl font-semibold italic text-[#5B5E4A] sm:text-4xl">
                  Global Export
                </h1>
                <p className="mx-auto max-w-xs text-xs leading-relaxed text-[#6C6F5A] sm:text-sm">
                  Direct Indian supply of Corn &amp; Rice DDGS and 15
                  dehydrated &amp; spray-dried powders.
                </p>
              </div>

              <div className="mt-6 flex w-full flex-col gap-2.5 sm:max-w-xs">
                <a
                  href="#quote-form"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6C6F5A] px-6 py-3 text-xs font-semibold text-[#F6EFD8] shadow-sm transition-colors hover:bg-[#183F20]"
                >
                  Request Export Quote
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/products#full-range"
                  className="text-xs font-semibold text-[#5B5E4A] underline-offset-4 hover:underline"
                >
                  Browse All Powders →
                </Link>
              </div>
            </div>

            {/* Right Framed Global Trade Visual + 4-Spec Footer Strip */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-7">
              <div className="relative flex-1 overflow-hidden rounded-[32px] border-4 border-[#F6EFD8]/30 bg-[#F6EFD8] shadow-2xl">
                <img
                  src="/images/export-global-trade.jpg"
                  alt="Container ship, air freight, and global export logistics"
                  className="h-72 w-full object-cover object-center sm:h-96 lg:h-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-[#F6EFD8]/95 px-4 py-3 text-center shadow-sm">
                  <Wheat className="mx-auto h-4 w-4 text-[#6C6F5A]" />
                  <p className="mt-1 text-[11px] font-bold text-[#183F20]">
                    Corn &amp; Rice DDGS
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F6EFD8]/95 px-4 py-3 text-center shadow-sm">
                  <Leaf className="mx-auto h-4 w-4 text-[#6C6F5A]" />
                  <p className="mt-1 text-[11px] font-bold text-[#183F20]">
                    15+ Pure Powders
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F6EFD8]/95 px-4 py-3 text-center shadow-sm">
                  <PackageCheck className="mx-auto h-4 w-4 text-[#6C6F5A]" />
                  <p className="mt-1 text-[11px] font-bold text-[#183F20]">
                    25–50 kg Sacks
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F6EFD8]/95 px-4 py-3 text-center shadow-sm">
                  <Globe className="mx-auto h-4 w-4 text-[#6C6F5A]" />
                  <p className="mt-1 text-[11px] font-bold text-[#183F20]">
                    FOB &amp; CIF Ports
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Interactive Supply Division Switcher: Cattle Feed (DDGS) or 15+ Powders */}
      <section className="bg-[#F7F7EF] py-16 text-[#183F20] sm:py-20">
        <Container>
          <Suspense fallback={<SupplyDivisionSwitcher />}>
            <DynamicSupplyDivision />
          </Suspense>
        </Container>
      </section>

      {/* 3. Bulk Quotation Form & Buyer Portal (White) */}
      <section className="bg-white py-14 sm:py-16">
        <Container>
          <Suspense fallback={<LoadingState label="Loading export portal..." />}>
            <WholesaleContent searchParamsPromise={searchParams} />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
