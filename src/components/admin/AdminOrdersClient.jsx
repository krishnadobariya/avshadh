"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createManualOrderAction,
  updateOrderStatusAction,
} from "@/actions/admin.actions";
import { GlobalCustomerChatPanel } from "@/components/admin/GlobalCustomerChatPanel";
import { formatCurrency, formatDate } from "@/utils/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateFeedback";

const ORDER_STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const PAYMENT_STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

const SHIPMENT_STATUS_LABELS = {
  preparing: "Preparing",
  dispatched: "Dispatched",
  in_transit: "In Transit",
  delivered: "Delivered",
  returned: "Returned",
};

function getOrderStatusClass(status) {
  switch (String(status || "").toLowerCase()) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "pending":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    case "shipped":
      return "bg-sky-100 text-sky-800 border-sky-200";
    default:
      return "bg-[#EEF2E6] text-[#183F20] border-[#183F20]/15";
  }
}

function getPaymentStatusClass(status) {
  switch (String(status || "").toLowerCase()) {
    case "paid":
      return "bg-emerald-100 text-emerald-800";
    case "pending":
      return "bg-amber-100 text-amber-800";
    case "failed":
    case "refunded":
      return "bg-red-100 text-red-700";
    default:
      return "bg-stone-100 text-stone-700";
  }
}

export function AdminOrdersClient({ orders = [], products = [] }) {
  const router = useRouter();
  const [channelFilter, setChannelFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [manualProduct, setManualProduct] = useState(products[0]?.name || "");

  // Auto-open drawer if navigated from notification hash (#order-AVS-...)
  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash.startsWith("#order-")) {
      const orderNum = hash.replace("#order-", "");
      const match = orders.find((o) => o.order_number === orderNum);
      if (match) {
        const timer = setTimeout(() => setSelectedOrderId(match.id), 0);
        return () => clearTimeout(timer);
      }
    }
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesChannel =
        channelFilter === "all" ? true : o.order_channel === channelFilter;
      const matchesQuery =
        !q ||
        o.order_number?.toLowerCase().includes(q) ||
        o.customer_name?.toLowerCase().includes(q) ||
        o.customer_email?.toLowerCase().includes(q);
      return matchesChannel && matchesQuery;
    });
  }, [orders, channelFilter, query]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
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
    toast.success("Order status & tracking updated.");
    router.refresh();
  }

  async function handleCreateOrder(e) {
    e.preventDefault();
    setCreatingOrder(true);
    const fd = new FormData(e.currentTarget);
    const res = await createManualOrderAction({
      customerName: fd.get("customerName"),
      customerEmail: fd.get("customerEmail"),
      customerPhone: fd.get("customerPhone"),
      orderChannel: fd.get("orderChannel"),
      productName: manualProduct || fd.get("customProduct"),
      quantity: fd.get("quantity"),
      unit: fd.get("unit"),
      totalAmount: fd.get("totalAmount"),
      currency: fd.get("currency"),
      status: fd.get("status"),
      paymentStatus: fd.get("paymentStatus"),
      addressLine: fd.get("addressLine"),
    });
    setCreatingOrder(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to create order.");
      return;
    }
    toast.success(res.message || "Order recorded.");
    setShowAddOrder(false);
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-3.5 py-2.5 text-sm font-medium text-[#183F20] focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";
  const labelClass =
    "block text-[10px] font-bold uppercase tracking-wider text-[#183F20]/65";

  const activeShipment = activeOrder?.shipments?.[0] || {};
  const activeAddr = activeOrder?.shipping_address || {};
  const activeItems = activeOrder?.order_items || [];

  return (
    <div className="space-y-6">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#183F20]/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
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
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                channelFilter === tab.key
                  ? "bg-[#183F20] text-white shadow-xs"
                  : "bg-[#F7F7EF] text-[#183F20]/80 hover:bg-[#183F20]/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#183F20]/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order #, name, email..."
              className="w-full rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 py-2 pr-4 pl-10 text-sm text-[#183F20] placeholder:text-[#183F20]/45 focus:border-[#E2B448] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddOrder(true)}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#183F20] px-5 py-2.5 text-xs font-bold text-[#F7F7EF] shadow-xs transition-colors hover:bg-[#245C28]"
          >
            <Plus className="h-4 w-4 text-[#E2B448]" />
            Add Order
          </button>
        </div>
      </div>

      {/* Compact Orders Table */}
      {!filtered.length ? (
        <EmptyState
          title="No orders found"
          description="Orders placed through B2C checkout or B2B quotation conversion will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#183F20]/10 bg-[#F7F7EF] text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
              <tr>
                <th className="px-6 py-4">Order #</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Order Status</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183F20]/10">
              {filtered.map((order) => {
                const items = order.order_items || [];
                const firstItem = items[0];
                const extraCount = Math.max(0, items.length - 1);

                return (
                  <tr
                    key={order.id}
                    id={`order-${order.order_number}`}
                    onClick={() => setSelectedOrderId(order.id)}
                    className="cursor-pointer transition-colors hover:bg-[#F7F7EF]/60"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-sans font-bold tabular-nums text-[#183F20]">
                          #{order.order_number}
                        </span>
                        <span className="rounded-full bg-[#183F20]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#183F20]">
                          {order.order_channel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-stone-500">
                        {formatDate(order.created_at)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#183F20]">
                        {order.customer_name}
                      </p>
                      <p className="max-w-[200px] truncate text-xs text-stone-500">
                        {order.customer_email}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="max-w-[220px] truncate font-medium text-[#183F20]">
                        {firstItem
                          ? `${firstItem.product_name} × ${firstItem.quantity}`
                          : "Order items"}
                      </p>
                      {extraCount > 0 && (
                        <p className="text-[11px] text-stone-500">
                          +{extraCount} more item{extraCount > 1 ? "s" : ""}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-sans text-base font-bold tabular-nums text-[#183F20]">
                      {formatCurrency(order.total_amount, order.currency || "INR")}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${getOrderStatusClass(
                          order.status
                        )}`}
                      >
                        {ORDER_STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${getPaymentStatusClass(
                          order.payment_status
                        )}`}
                      >
                        {PAYMENT_STATUS_LABELS[order.payment_status] ||
                          order.payment_status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrderId(order.id);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#183F20] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#245C28]"
                      >
                        Manage
                        <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-Over Order Details & Update Drawer */}
      {activeOrder && (
        <div
          onClick={() => setSelectedOrderId(null)}
          className="fixed inset-0 z-[60] flex justify-end bg-black/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#183F20]/10 bg-[#183F20] px-6 py-4 text-white">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E2B448]">
                    {activeOrder.order_channel} Order
                  </span>
                  <span className="text-xs text-white/60">·</span>
                  <span className="text-xs text-white/80">
                    {formatDate(activeOrder.created_at)}
                  </span>
                </div>
                <p className="font-sans text-xl font-bold tabular-nums">
                  #{activeOrder.order_number} · {activeOrder.customer_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 space-y-5 overflow-y-auto bg-[#F7F7EF]/50 p-6">
              {/* Status Summary Badges */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-2xs">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Order Total
                  </p>
                  <p className="font-sans text-2xl font-bold tabular-nums text-[#183F20]">
                    {formatCurrency(
                      activeOrder.total_amount,
                      activeOrder.currency || "INR"
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase ${getOrderStatusClass(
                      activeOrder.status
                    )}`}
                  >
                    Order: {ORDER_STATUS_LABELS[activeOrder.status] || activeOrder.status}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${getPaymentStatusClass(
                      activeOrder.payment_status
                    )}`}
                  >
                    Pay:{" "}
                    {PAYMENT_STATUS_LABELS[activeOrder.payment_status] ||
                      activeOrder.payment_status}
                  </span>
                </div>
              </div>

              {/* Ordered Items */}
              <div className="rounded-2xl border border-[#183F20]/10 bg-white p-4 text-xs">
                <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#183F20]/70">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#245C28]" />
                  Ordered Items ({activeItems.length})
                </p>
                <div className="mt-3 divide-y divide-stone-100">
                  {activeItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-3 py-2 first:pt-0 last:pb-0"
                    >
                      <span className="text-[#183F20]">
                        <strong>{item.product_name}</strong>
                        {item.variant_label ? ` (${item.variant_label})` : ""} ×{" "}
                        {item.quantity}
                      </span>
                      <span className="font-bold text-[#183F20]">
                        {formatCurrency(
                          item.total_price,
                          activeOrder.currency || "INR"
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Destination */}
              <div className="rounded-2xl border border-[#183F20]/10 bg-white p-4 text-xs">
                <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#183F20]/70">
                  <MapPin className="h-3.5 w-3.5 text-[#245C28]" />
                  Delivery Destination
                </p>
                <p className="mt-2 font-semibold text-[#183F20]">
                  {activeOrder.customer_name} · {activeOrder.customer_email}
                </p>
                <p className="mt-1 text-stone-600">
                  {activeAddr.line1 || activeAddr.address_line1 || "—"}
                  {activeAddr.city ? `, ${activeAddr.city}` : ""}
                  {activeAddr.state ? `, ${activeAddr.state}` : ""}
                  {activeAddr.postalCode || activeAddr.postal_code
                    ? ` — ${activeAddr.postalCode || activeAddr.postal_code}`
                    : ""}
                </p>
                {activeOrder.customer_phone && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-stone-600">
                    <Phone className="h-3.5 w-3.5 text-[#245C28]" />
                    {activeOrder.customer_phone}
                  </p>
                )}
              </div>

              {/* Update Order Form */}
              <form
                key={activeOrder.id}
                onSubmit={(e) => handleUpdate(e, activeOrder.id)}
                className="space-y-4 rounded-2xl border border-[#183F20]/10 bg-white p-5"
              >
                <p className="text-sm font-bold text-[#183F20]">
                  Update Order &amp; Shipment Tracking
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className={labelClass}>Order Status</label>
                    <select
                      name="status"
                      defaultValue={activeOrder.status}
                      className={inputClass}
                    >
                      {Object.entries(ORDER_STATUS_LABELS).map(([val, text]) => (
                        <option key={val} value={val}>
                          {text}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className={labelClass}>Payment Status</label>
                    <select
                      name="paymentStatus"
                      defaultValue={activeOrder.payment_status}
                      className={inputClass}
                    >
                      {Object.entries(PAYMENT_STATUS_LABELS).map(
                        ([val, text]) => (
                          <option key={val} value={val}>
                            {text}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className={labelClass}>Shipment Status</label>
                    <select
                      name="shipmentStatus"
                      defaultValue={activeShipment.status || "preparing"}
                      className={inputClass}
                    >
                      {Object.entries(SHIPMENT_STATUS_LABELS).map(
                        ([val, text]) => (
                          <option key={val} value={val}>
                            {text}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className={labelClass}>Courier / Carrier</label>
                    <input
                      name="carrier"
                      defaultValue={activeShipment.carrier || ""}
                      placeholder="e.g. Delhivery"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className={labelClass}>Tracking Number</label>
                    <input
                      name="trackingNumber"
                      defaultValue={activeShipment.tracking_number || ""}
                      placeholder="e.g. AWB123456"
                      className={inputClass}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={savingId === activeOrder.id}
                  className="w-full"
                >
                  <Package className="mr-1.5 h-4 w-4" />
                  {savingId === activeOrder.id
                    ? "Saving..."
                    : "Save Order Update"}
                </Button>
              </form>

              <GlobalCustomerChatPanel
                customerEmail={activeOrder.customer_email}
                userId={activeOrder.user_id}
              />
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Drawer for Manual Order Entry */}
      {showAddOrder && (
        <div
          onClick={() => setShowAddOrder(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col bg-[#F7F7EF] shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#183F20] px-6 py-5 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#E2B448]">
                  Manual Order &amp; Revenue
                </p>
                <h3 className="font-serif text-xl font-bold text-white">
                  Record Completed / Confirmed Order
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddOrder(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateOrder}
              className="flex-1 space-y-4 overflow-y-auto p-6"
            >
              <div className="grid gap-4 rounded-3xl border border-[#183F20]/10 bg-white p-5 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className={labelClass}>Customer / Company Name *</label>
                  <input
                    name="customerName"
                    required
                    placeholder="e.g. Bharat Foods Pvt Ltd"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={labelClass}>Customer Email</label>
                  <input
                    name="customerEmail"
                    type="email"
                    placeholder="buyer@company.com"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={labelClass}>Phone / WhatsApp</label>
                  <input
                    name="customerPhone"
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className={labelClass}>Delivery City / Address</label>
                  <input
                    name="addressLine"
                    placeholder="e.g. Mumbai, Maharashtra"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 rounded-3xl border border-[#183F20]/10 bg-white p-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className={labelClass}>Order Channel</label>
                  <select name="orderChannel" defaultValue="b2b" className={inputClass}>
                    <option value="b2b">Wholesale B2B</option>
                    <option value="b2c">Retail B2C</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Product *</label>
                  {products.length > 0 ? (
                    <select
                      value={manualProduct}
                      onChange={(e) => setManualProduct(e.target.value)}
                      className={inputClass}
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                      <option value="">Other (Type manually)</option>
                    </select>
                  ) : (
                    <input
                      name="customProduct"
                      required
                      placeholder="Product name"
                      className={inputClass}
                    />
                  )}
                </div>

                {products.length > 0 && !manualProduct ? (
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className={labelClass}>Custom Product Name *</label>
                    <input
                      name="customProduct"
                      required
                      placeholder="Enter product name"
                      className={inputClass}
                    />
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <label className={labelClass}>Quantity</label>
                  <input
                    name="quantity"
                    type="number"
                    step="0.01"
                    min="0.01"
                    defaultValue="1"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Unit</label>
                  <select name="unit" defaultValue="Metric Ton" className={inputClass}>
                    <option value="Metric Ton">Metric Ton</option>
                    <option value="Kilogram">Kilogram</option>
                    <option value="Pack">Pack / Pouch</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Total Deal Amount *</label>
                  <input
                    name="totalAmount"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="e.g. 45000"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Currency</label>
                  <select name="currency" defaultValue="INR" className={inputClass}>
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Order Status</label>
                  <select name="status" defaultValue="confirmed" className={inputClass}>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Payment Status</label>
                  <select name="paymentStatus" defaultValue="paid" className={inputClass}>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <Button type="submit" disabled={creatingOrder} className="w-full">
                <Plus className="mr-1.5 h-4 w-4" />
                {creatingOrder ? "Creating Order..." : "Save & Add Order"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
