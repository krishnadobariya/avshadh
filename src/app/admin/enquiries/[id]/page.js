import { Suspense } from "react";
import { connection } from "next/server";
import { Globe, Mail, MapPin, Package, Phone } from "lucide-react";
import { getEnquiryByIdAdmin } from "@/services/enquiries.service";
import { formatCurrency, formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";
import { AdminQuotationForm } from "@/components/admin/AdminQuotationForm";
import { AdminQuotationChat } from "@/components/admin/AdminQuotationChat";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export const metadata = {
  title: "Review Enquiry",
};

async function AdminEnquiryDetailContent({ paramsPromise }) {
  await connection();
  const { id } = await paramsPromise;
  const { data: enquiry } = await getEnquiryByIdAdmin(id);

  if (!enquiry) {
    return (
      <EmptyState
        title="Enquiry not found"
        description="This enquiry may have been deleted."
      />
    );
  }

  const quotations = enquiry.quotations || [];

  return (
    <div className="space-y-6">
      {/* Buyer Enquiry Details Card */}
      <div className="overflow-hidden rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183F20]/10 bg-[#F7F7EF]/70 px-6 py-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#183F20]">
              {enquiry.company_name} ({enquiry.country})
            </h2>
            <p className="text-xs text-stone-500">
              Submitted {formatDate(enquiry.created_at)}
            </p>
          </div>
          <Badge tone="emerald">{enquiry.status}</Badge>
        </div>

        <div className="grid gap-4 p-6 text-xs sm:grid-cols-3">
          <div className="space-y-1.5 rounded-2xl bg-[#F7F7EF]/70 p-4">
            <p className="font-bold uppercase tracking-wider text-[#183F20]/65">
              Buyer Contact
            </p>
            <p className="text-sm font-bold text-[#183F20]">
              {enquiry.contact_name}
            </p>
            <p className="flex items-center gap-1.5 text-stone-600">
              <Mail className="h-3.5 w-3.5 text-[#245C28]" />
              {enquiry.email}
            </p>
            <p className="flex items-center gap-1.5 text-stone-600">
              <Phone className="h-3.5 w-3.5 text-[#245C28]" />
              {enquiry.phone}
            </p>
          </div>

          <div className="space-y-1.5 rounded-2xl bg-[#F7F7EF]/70 p-4">
            <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#183F20]/65">
              <Package className="h-3.5 w-3.5 text-[#245C28]" />
              Product &amp; Volume
            </p>
            <p className="text-sm font-bold text-[#183F20]">
              {enquiry.product_interest}
            </p>
            <p className="text-stone-700">
              Quantity:{" "}
              <strong>
                {enquiry.quantity} {enquiry.unit}
              </strong>
            </p>
          </div>

          <div className="space-y-1.5 rounded-2xl bg-[#F7F7EF]/70 p-4">
            <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#183F20]/65">
              <MapPin className="h-3.5 w-3.5 text-[#245C28]" />
              Packaging &amp; Delivery
            </p>
            <p className="text-stone-700">
              Packaging: <strong>{enquiry.packaging_requirement || "—"}</strong>
            </p>
            <p className="text-stone-700">
              Destination: <strong>{enquiry.destination_location || "—"}</strong>
            </p>
          </div>

          {enquiry.message && (
            <div className="rounded-2xl border border-[#183F20]/10 bg-white p-4 text-sm text-stone-700 sm:col-span-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#183F20]/60">
                Buyer Notes
              </p>
              <p className="mt-1 leading-relaxed">{enquiry.message}</p>
            </div>
          )}
        </div>
      </div>

      {/* Sent Quotations History */}
      {quotations.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
          <div className="border-b border-[#183F20]/10 bg-[#F7F7EF]/70 px-6 py-4">
            <h3 className="text-base font-bold text-[#183F20]">
              Sent Quotations ({quotations.length})
            </h3>
          </div>
          <div className="divide-y divide-[#183F20]/10">
            {quotations.map((q) => (
              <div key={q.id} className="space-y-2 p-5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-sans text-base font-bold tabular-nums text-[#183F20]">
                      #{q.quotation_number} —{" "}
                      {formatCurrency(q.total_amount, q.currency)}
                    </p>
                    <p className="text-xs text-stone-500">
                      Incoterm: {q.incoterm || "FOB"} · Sent{" "}
                      {formatDate(q.created_at)}
                      {q.valid_until
                        ? ` · Valid until ${formatDate(q.valid_until)}`
                        : ""}
                    </p>
                  </div>
                  <Badge tone={q.status === "accepted" ? "emerald" : "amber"}>
                    {q.status}
                  </Badge>
                </div>

                {q.notes && (
                  <p className="text-xs text-stone-600">
                    <strong>Your Note:</strong> {q.notes}
                  </p>
                )}

                {q.buyer_notes && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                    <strong>Buyer Negotiation Note:</strong> {q.buyer_notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Single Unified Chat Panel Across All Quotations */}
      {quotations.length > 0 && <AdminQuotationChat quotations={quotations} />}

      <AdminQuotationForm
        enquiry={enquiry}
        hasExistingQuotes={quotations.length > 0}
      />
    </div>
  );
}

export default function AdminEnquiryDetailPage({ params }) {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Quotation"
        title="Review B2B Enquiry"
        description="Inspect buyer requirements and send an official FOB/CIF quotation."
        icon={Globe}
        backHref="/admin/enquiries"
        backLabel="Back to Enquiries"
      />
      <Suspense fallback={<LoadingState label="Loading enquiry..." />}>
        <AdminEnquiryDetailContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
