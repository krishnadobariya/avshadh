import { Suspense } from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/utils/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";

export const metadata = {
  title: "Transaction History",
};

async function CustomerTransactionsList() {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();

  const { data: payments } = await supabase
    .from("payments")
    .select("*, orders ( id, order_number )")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!payments?.length) {
    return (
      <EmptyState
        title="No transactions yet"
        description="Your payment receipts and refund statuses will appear here."
        action={
          <Link href="/shop">
            <Button>Browse Shop</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {payments.map((p) => (
        <Card key={p.id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="space-y-1">
              <p className="font-semibold text-[#183F20]">
                Order #{p.orders?.order_number || "—"} ·{" "}
                {formatCurrency(p.amount, p.currency || "INR")}
              </p>
              <p className="text-xs text-stone-500">
                Provider: {p.provider} · Ref: {p.provider_payment_id || p.provider_order_id || "—"} ·{" "}
                {formatDate(p.created_at)}
              </p>
              {p.refund_status ? (
                <p className="text-xs text-amber-800">
                  Refund: {p.refund_status} ({formatCurrency(p.refund_amount || 0, p.currency || "INR")})
                </p>
              ) : null}
            </div>
            <Badge tone={p.status === "captured" ? "emerald" : "amber"}>
              {p.status}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AccountTransactionsPage() {
  return (
    <div>
      <PageHeader
        badge="Payments"
        title="Transaction History"
        description="View your payment records, statuses, and refund updates."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading transactions..." />}>
          <CustomerTransactionsList />
        </Suspense>
      </Container>
    </div>
  );
}
