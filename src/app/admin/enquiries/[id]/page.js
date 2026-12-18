import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { getEnquiryByIdAdmin } from "@/services/enquiries.service";
import { formatCurrency, formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";
import { AdminQuotationForm } from "@/components/admin/AdminQuotationForm";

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

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-3 p-6 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#183F20]">
              {enquiry.company_name} ({enquiry.country})
            </h2>
            <Badge tone="emerald">{enquiry.status}</Badge>
          </div>
          <p>
            <strong>Contact:</strong> {enquiry.contact_name} · {enquiry.email} ·{" "}
            {enquiry.phone}
          </p>
          <p>
            <strong>Product:</strong> {enquiry.product_interest} ·{" "}
            <strong>Quantity:</strong> {enquiry.quantity} {enquiry.unit}
          </p>
          <p>
            <strong>Packaging:</strong> {enquiry.packaging_requirement || "—"} ·{" "}
            <strong>Destination:</strong> {enquiry.destination_location || "—"}
          </p>
          {enquiry.message ? (
            <p className="rounded bg-stone-50 p-3 text-stone-700">
              {enquiry.message}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {enquiry.quotations?.length ? (
        <Card>
          <CardContent className="space-y-3 p-6">
            <h3 className="font-semibold text-[#183F20]">Sent Quotations</h3>
            {enquiry.quotations.map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 p-4 text-sm"
              >
                <div>
                  <p className="font-semibold">
                    {q.quotation_number} —{" "}
                    {formatCurrency(q.total_amount, q.currency)}
                  </p>
                  <p className="text-xs text-stone-500">
                    Created {formatDate(q.created_at)}
                    {q.buyer_notes ? ` · Buyer note: "${q.buyer_notes}"` : ""}
                  </p>
                </div>
                <Badge tone="amber">{q.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <AdminQuotationForm enquiry={enquiry} />
    </div>
  );
}

export default function AdminEnquiryDetailPage({ params }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#183F20]">Review Enquiry</h1>
        <Link
          href="/admin/enquiries"
          className="text-sm font-medium text-[#245C28] hover:underline"
        >
          ← Back to Enquiries
        </Link>
      </div>
      <Suspense fallback={<LoadingState label="Loading enquiry..." />}>
        <AdminEnquiryDetailContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
