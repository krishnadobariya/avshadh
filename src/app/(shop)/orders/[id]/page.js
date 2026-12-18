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
import { ConfirmDeliveryButton } from "@/components/shop/ConfirmDeliveryButton";

export const metadata = {
  title: "Order Details",
};

async function OrderDetailContent({ paramsPromise }) {
  const { id } = await paramsPromise;
  const { user } = await requireAuth("/login");
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items ( * ),
      payments ( * ),
      shipments ( * )
    `
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        description="This order does not exist or belongs to another account."
        action={
          <Link href="/account/orders">
            <Button variant="outline">Back to My Orders</Button>
          </Link>
        }
      />
    );
  }

  const shipment = order.shipments?.[0] || null;
  const payment = order.payments?.[0] || null;
  const addr = order.shipping_address || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#183F20]">
            Order #{order.order_number}
          </h2>
          <p className="text-sm text-stone-500">
            Placed on {formatDate(order.created_at)}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge tone="emerald">Order: {order.status}</Badge>
          <Badge tone="amber">Payment: {order.payment_status}</Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-2 p-6 text-sm">
            <h3 className="text-base font-semibold text-[#183F20]">
              Shipping Address
            </h3>
            <p className="font-medium text-stone-900">{order.customer_name}</p>
            <p className="text-stone-600">{addr.line1}</p>
            <p className="text-stone-600">
              {addr.city}, {addr.state} {addr.postalCode}
            </p>
            <p className="text-stone-600">{addr.country}</p>
            <p className="text-stone-600">Phone: {order.customer_phone}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-6 text-sm">
            <h3 className="text-base font-semibold text-[#183F20]">
              Shipment Tracking
            </h3>
            {shipment ? (
              <>
                <p>
                  Status: <strong className="uppercase">{shipment.status}</strong>
                </p>
                <p>Carrier: {shipment.carrier || "Pending assignment"}</p>
                <p>Tracking #: {shipment.tracking_number || "Pending"}</p>
                {order.status !== "delivered" && order.status !== "cancelled" ? (
                  <div className="pt-2">
                    <ConfirmDeliveryButton orderId={order.id} />
                  </div>
                ) : null}
              </>
            ) : (
              <p className="text-stone-500">Preparing shipment details.</p>
            )}
            {payment ? (
              <p className="pt-2 text-xs text-stone-500">
                Payment Ref: {payment.provider_payment_id || payment.provider}
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <h3 className="text-base font-semibold text-[#183F20]">Order Items</h3>
          <div className="divide-y divide-stone-100 text-sm">
            {(order.order_items || []).map((item) => (
              <div key={item.id} className="flex justify-between py-3">
                <span>
                  <strong>{item.product_name}</strong>
                  {item.variant_label ? ` (${item.variant_label})` : ""} ×{" "}
                  {item.quantity}
                </span>
                <span className="font-semibold">
                  {formatCurrency(item.total_price, order.currency || "INR")}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal, order.currency || "INR")}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>
                {Number(order.shipping_amount) === 0
                  ? "Free"
                  : formatCurrency(order.shipping_amount, order.currency || "INR")}
              </span>
            </div>
            {Number(order.discount_amount) > 0 ? (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>
                  -{formatCurrency(order.discount_amount, order.currency || "INR")}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between text-base font-bold text-[#183F20]">
              <span>Total</span>
              <span>{formatCurrency(order.total_amount, order.currency || "INR")}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OrderConfirmationPage({ params }) {
  return (
    <div>
      <PageHeader
        badge="Order Confirmation"
        title="Order Summary & Tracking"
        description="Thank you for shopping with AVSHDH ORGANICS."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading order details..." />}>
          <OrderDetailContent paramsPromise={params} />
        </Suspense>
      </Container>
    </div>
  );
}
