import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Plus } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getBuyerQuotations } from "@/services/enquiries.service";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { BuyerQuotationsClient } from "@/components/wholesale/BuyerQuotationsClient";

export const metadata = {
  title: "Wholesale & Export Quotations",
};

async function QuotationsContent() {
  const { user } = await requireAuth("/login?next=/wholesale/quotations");
  const { data: quotations } = await getBuyerQuotations(user.id, user.email || "");
  return <BuyerQuotationsClient quotations={quotations} />;
}

export default function WholesaleQuotationsPage() {
  return (
    <div className="bg-[#F7F7EF]/40 pb-16 pt-10 sm:pt-14">
      <Container className="space-y-8">
        {/* Deep-Forest Header Banner */}
        <div className="relative overflow-hidden rounded-[2rem] bg-[#183F20] p-7 text-white shadow-lg sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E2B448]/15 blur-3xl"
          />
          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B448]">
                <FileText className="h-3 w-3" />
                B2B &amp; Export Quotations
              </span>
              <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Quotation History &amp; Approvals
              </h1>
              <p className="mt-1 text-xs text-[#F7F7EF]/80 sm:text-sm">
                Review negotiated quotes, respond to terms, and convert accepted
                quotations into bulk orders.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
              <Link
                href="/account"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#183F20]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Account
              </Link>
              <Link
                href="/wholesale#quote-form"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B448] px-4 py-2 text-xs font-bold text-[#183F20] transition-colors hover:bg-[#edd280]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Quote Request
              </Link>
            </div>
          </div>
        </div>

        <Suspense fallback={<LoadingState label="Loading quotations..." />}>
          <QuotationsContent />
        </Suspense>
      </Container>
    </div>
  );
}
