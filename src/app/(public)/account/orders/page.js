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
  title: "My Orders",
};

async function OrderHistoryContent() {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!orders?.length) {
    return (
      <EmptyState
        title="No orders yet"
        description="Your retail orders and shipment tracking details will appear here."
        action={
          <Link href="/shop">
            <Button>Start Shopping</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Card key={order.id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="space-y-1">
              <p className="font-semibold text-[#183F20]">
                Order #{order.order_number}
              </p>
              <p className="text-sm text-stone-500">
                Placed on {formatDate(order.created_at)} · Total:{" "}
                <strong className="text-stone-900">
                  {formatCurrency(order.total_amount, order.currency || "INR")}
                </strong>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone="emerald">{order.status}</Badge>
              <Link href={`/orders/${order.id}`}>
                <Button size="sm" variant="outline">
                  Track Order
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AccountOrdersPage() {
  return (
    <div>
      <PageHeader
        badge="Order History"
        title="My Orders & Tracking"
        description="View past orders, payment status, and live shipment updates."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading your orders..." />}>
          <OrderHistoryContent />
        </Suspense>
      </Container>
    </div>
  );
}
