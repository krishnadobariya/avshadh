import { Suspense } from "react";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { getBuyerQuotations } from "@/services/enquiries.service";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { BuyerQuotationsClient } from "@/components/wholesale/BuyerQuotationsClient";

export const metadata = {
  title: "Wholesale Quotations",
};

async function QuotationsContent() {
  const { user } = await requireRole(
    [USER_ROLES.B2B_BUYER, USER_ROLES.ADMIN],
    "/wholesale/register"
  );
  const { data: quotations } = await getBuyerQuotations(user.id);
  return <BuyerQuotationsClient quotations={quotations} />;
}

export default function WholesaleQuotationsPage() {
  return (
    <div>
      <PageHeader
        badge="B2B Quotations"
        title="Quotation History & Approvals"
        description="Review negotiated quotes, respond to terms, and convert accepted quotations into bulk orders."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading quotations..." />}>
          <QuotationsContent />
        </Suspense>
      </Container>
    </div>
  );
}
