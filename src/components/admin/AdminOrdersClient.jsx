"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateOrderStatusAction } from "@/actions/admin.actions";
import { formatCurrency, formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateFeedback";

export function AdminOrdersClient({ orders = [] }) {
  const router = useRouter();
  const [channelFilter, setChannelFilter] = useState("all");
  const [savingId, setSavingId] = useState(null);

  const filtered = orders.filter((o) =>
    channelFilter === "all" ? true : o.order_channel === channelFilter
  );

  async function handleUpdate(e, orderId) {
    e.preventDefault();
    setSavingId(orderId);
    const fd = new FormData(e.currentTarget);
    const res = await updateOrderStatusAction({
      orderId,
      status: fd.get("status"),
      paymentStatus: fd.get("paymentStatus"),
      shipmentStatus: fd.get("shipmentStatus"),
      carrier: fd.get("carrier"),
      trackingNumber: fd.get("trackingNumber"),
    });
    setSavingId(null);

    if (!res.ok) {
      toast.error(res.error || "Failed to update order.");
      return;
    }
    toast.success("Order updated.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `All Orders (${orders.length})` },
          {
            key: "b2c",
            label: `Retail B2C (${orders.filter((o) => o.order_channel === "b2c").length})`,
          },
          {
            key: "b2b",
            label: `Wholesale B2B (${orders.filter((o) => o.order_channel === "b2b").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setChannelFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium cursor-pointer ${
              channelFilter === tab.key
                ? "bg-[#245C28] text-white"
                : "border border-stone-200 bg-white text-stone-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {!filtered.length ? (
        <EmptyState
          title="No orders found"
          description="Orders placed through B2C checkout or B2B quotation conversion will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const shipment = order.shipments?.[0] || {};
            return (
              <Card key={order.id}>
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#183F20]">
                        #{order.order_number} · {order.customer_name}
                      </p>
                      <p className="text-xs text-stone-500">
                        {order.customer_email} · {formatDate(order.created_at)} · Channel:{" "}
                        <strong className="uppercase">{order.order_channel}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#183F20]">
                        {formatCurrency(order.total_amount, order.currency || "INR")}
                      </span>
                      <Badge tone="emerald">{order.status}</Badge>
                      <Badge tone="amber">Pay: {order.payment_status}</Badge>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => handleUpdate(e, order.id)}
                    className="grid gap-2 border-t border-stone-100 pt-3 sm:grid-cols-6"
                  >
                    <select
                      name="status"
                      defaultValue={order.status}
                      className="rounded border border-stone-300 bg-white px-2 py-1.5 text-xs"
                    >
                      {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map(
                        (s) => (
                          <option key={s} value={s}>{s}</option>
                        )
                      )}
                    </select>
                    <select
                      name="paymentStatus"
                      defaultValue={order.payment_status}
                      className="rounded border border-stone-300 bg-white px-2 py-1.5 text-xs"
                    >
                      {["pending", "paid", "failed", "refunded"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <select
                      name="shipmentStatus"
                      defaultValue={shipment.status || "preparing"}
                      className="rounded border border-stone-300 bg-white px-2 py-1.5 text-xs"
                    >
                      {["preparing", "dispatched", "in_transit", "delivered", "returned"].map(
                        (s) => (
                          <option key={s} value={s}>{s}</option>
                        )
                      )}
                    </select>
                    <input
                      name="carrier"
                      defaultValue={shipment.carrier || ""}
                      placeholder="Carrier"
                      className="rounded border border-stone-300 px-2 py-1.5 text-xs"
                    />
                    <input
                      name="trackingNumber"
                      defaultValue={shipment.tracking_number || ""}
                      placeholder="Tracking #"
                      className="rounded border border-stone-300 px-2 py-1.5 text-xs"
                    />
                    <Button type="submit" size="sm" disabled={savingId === order.id}>
                      {savingId === order.id ? "Saving..." : "Update"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
