import Link from "next/link";
import { ArrowRight, PackageCheck, ShoppingBag } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function ChannelsSection() {
  return (
    <section className="py-16">
      <Container className="grid gap-8 lg:grid-cols-2">
        {/* B2B Wholesale Section */}
        <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#183F20]/15 bg-[#183F20] text-white shadow-lg">
          <div className="p-8 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#245C28] px-3 py-1 text-xs font-semibold text-[#C6A64B]">
              <PackageCheck className="h-3.5 w-3.5" />
              B2B Wholesale &amp; Export
            </div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Bulk Supply for Manufacturers &amp; Importers
            </h2>
            <p className="text-sm leading-relaxed text-[#F7F7EF]/85">
              Order metric-ton quantities of DDGS, dehydrated onion, tomato, garlic,
              and ginger powders with export-ready multi-wall packaging and transparent
              FOB/CIF quotations.
            </p>
            <div className="pt-2">
              <Link href="/wholesale">
                <Button variant="secondary">
                  Request Wholesale Quote
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
          <img
            src="/images/wholesale-packaging.jpg"
            alt="Bulk kraft bags and export packaging"
            className="h-52 w-full object-cover"
          />
        </div>

        {/* B2C Shopping Section */}
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-[#F7F7EF] p-8 shadow-sm">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#245C28]/10 px-3 py-1 text-xs font-semibold text-[#245C28]">
              <ShoppingBag className="h-3.5 w-3.5" />
              B2C Retail Store (India)
            </div>
            <h2 className="text-2xl font-bold text-[#183F20] sm:text-3xl">
              Convenient Consumer Packs Delivered Nationwide
            </h2>
            <p className="text-sm leading-relaxed text-stone-700">
              Shop pantry-friendly packs of dehydrated onion, tomato, garlic, and
              ginger powders directly from our online store with simple cart
              management and domestic delivery.
            </p>
            <ul className="space-y-2 pt-2 text-sm text-stone-700">
              <li>• Resealable retail packs for everyday cooking</li>
              <li>• Transparent INR pricing with instant cart updates</li>
              <li>• Direct dispatch from AVSHDH ORGANICS</li>
            </ul>
          </div>

          <div className="pt-8">
            <Link href="/shop">
              <Button size="lg">
                Shop Online Now
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
