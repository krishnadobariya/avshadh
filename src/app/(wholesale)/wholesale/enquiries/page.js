import { Suspense } from "react";
import Link from "next/link";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { getBuyerEnquiries } from "@/services/enquiries.service";
import { formatDate } from "@/utils/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";

export const metadata = {
  title: "Wholesale Enquiries",
};

async function BuyerEnquiriesContent() {
  const { user } = await requireRole(
    [USER_ROLES.B2B_BUYER, USER_ROLES.ADMIN],
    "/wholesale/register"
  );
  const { data: enquiries } = await getBuyerEnquiries(user.id);

  if (!enquiries.length) {
    return (
      <EmptyState
        title="No enquiries submitted yet"
        description="Submit a bulk enquiry to receive a formal quotation from our trade desk."
        action={
          <Link href="/wholesale#quote-form">
            <Button>Request a Quote</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {enquiries.map((item) => (
        <Card key={item.id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="space-y-1">
              <p className="font-semibold text-[#183F20]">
                {item.product_interest} · {item.quantity} {item.unit}
              </p>
              <p className="text-sm text-stone-600">
                Destination: {item.destination_location || item.country} · Packaging:{" "}
                {item.packaging_requirement || "Standard bulk"}
              </p>
              <p className="text-xs text-stone-500">
                Submitted {formatDate(item.created_at)}
              </p>
            </div>
            <Badge tone="emerald">{item.status}</Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function WholesaleEnquiriesPage() {
  return (
    <div>
      <PageHeader
        badge="B2B Enquiries"
        title="My Wholesale Enquiries"
        description="Track the status of your bulk product and export enquiries."
      />
      <Container className="space-y-6 py-12">
        <div className="flex justify-end">
          <Link href="/wholesale#quote-form">
            <Button>New Bulk Enquiry</Button>
          </Link>
        </div>
        <Suspense fallback={<LoadingState label="Loading enquiries..." />}>
          <BuyerEnquiriesContent />
        </Suspense>
      </Container>
    </div>
  );
}
