import { Suspense } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateFeedback";
import { getWholesaleEnquiries } from "@/services/enquiries.service";
import { formatDate } from "@/utils/format";

async function AdminEnquiriesList() {
  const { data, error, isConfigured } = await getWholesaleEnquiries();

  if (!isConfigured) {
    return (
      <EmptyState
        title="Supabase not configured"
        description="Connect Supabase to view B2B wholesale and international export enquiries."
      />
    );
  }

  if (error) {
    return <ErrorState title="Unable to load enquiries" description={error.message} />;
  }

  if (!data.length) {
    return (
      <EmptyState
        title="No wholesale enquiries yet"
        description="B2B and international export enquiries will appear here once submitted."
      />
    );
  }

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <Card key={item.id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="space-y-1">
              <p className="font-semibold text-stone-900">
                {item.company_name} ({item.country})
              </p>
              <p className="text-sm text-stone-600">
                {item.product_interest} · {item.quantity} {item.unit || "MT"}
              </p>
              <p className="text-xs text-stone-500">
                {item.contact_name} · {item.email} · {formatDate(item.created_at)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone="emerald">{item.status}</Badge>
              <Link href={`/admin/enquiries/${item.id}`}>
                <Button size="sm" variant="outline">
                  Review / Quote
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AdminEnquiriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">B2B &amp; Export Enquiries</h1>
        <p className="text-sm text-stone-600">
          Review incoming domestic wholesale and international bulk requests.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading enquiries..." />}>
        <AdminEnquiriesList />
      </Suspense>
    </div>
  );
}
