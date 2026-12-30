"use client";

import Script from "next/script";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/utils/format";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";
import { calculateShippingAmount } from "@/services/shipping.service";

const FALLBACK_IMAGES = new Map(
  AVSHDH_PRODUCT_RANGE.map((p) => [p.slug, p.image])
);

export function CheckoutClient({
  savedAddresses = [],
  userEmail = "",
  userProfile = null,
  isAuthenticated = false,
  shippingConfig = { shippingFee: 0, freeShippingThreshold: 0 },
}) {
  const router = useRouter();
  const { items, getSubtotal, clearCart } = useCart();

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `idem_${Date.now()}`
  );
  const [couponCode, setCouponCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const defaultAddr = savedAddresses[0] || null;
  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddr?.id || "new"
  );
  const [address, setAddress] = useState({
    fullName: defaultAddr?.full_name || userProfile?.full_name || "",
    email: userEmail || userProfile?.email || "",
    phone: defaultAddr?.phone || userProfile?.phone || "",
    line1: defaultAddr?.address_line1 || "",
    city: defaultAddr?.city || "",
    state: defaultAddr?.state || "",
    postalCode: defaultAddr?.postal_code || "",
    country: defaultAddr?.country || userProfile?.country || "India",
  });

  const subtotal = useMemo(() => getSubtotal(), [getSubtotal, items]);
  const isDomestic = address.country.trim().toLowerCase() === "india";
  const estimatedShipping = isDomestic
    ? calculateShippingAmount(subtotal, shippingConfig)
    : null;

  if (!items.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-[#F7F7EF]/60 px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
          Your cart is empty
        </h2>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600 sm:text-sm">
          Add items from our product catalog before checking out.
        </p>
        <Link
          href="/products#full-range"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28]"
        >
          <span>Browse Our Products</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
        </Link>
      </div>
    );
  }

  async function handleCheckout(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            id: i.id,
            slug: i.slug,
            unit: i.unit,
            quantity: i.quantity,
          })),
          couponCode,
          shippingAddress: address,
          idempotencyKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Checkout failed.");
        setSubmitting(false);
        return;
      }

      if (data.alreadyProcessed || data.mode === "pending_payment") {
        clearCart();
        toast.success(`Order ${data.orderNumber} placed!`);
        const dest = isAuthenticated
          ? `/orders/${data.orderId}`
          : `/orders/${data.orderId}?order=${encodeURIComponent(data.orderNumber)}`;
        router.push(dest);
        return;
      }

      if (data.mode === "razorpay" && window.Razorpay) {
        const rp = new window.Razorpay({
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: "AVSHDH ORGANICS",
          description: "Retail Order Payment",
          order_id: data.razorpayOrderId,
          prefill: {
            name: address.fullName,
            email: address.email || userEmail,
            contact: address.phone,
          },
          handler: async (response) => {
            const verifyRes = await fetch("/api/checkout/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                items: items.map((i) => ({
                  id: i.id,
                  slug: i.slug,
                  unit: i.unit,
                  quantity: i.quantity,
                })),
                couponCode,
                shippingAddress: address,
                idempotencyKey,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              toast.error(verifyData.error || "Payment verification failed.");
              setSubmitting(false);
              return;
            }

            clearCart();
            toast.success(`Payment verified! Order #${verifyData.orderNumber}`);
            const dest = isAuthenticated
              ? `/orders/${verifyData.orderId}`
              : `/orders/${verifyData.orderId}?order=${encodeURIComponent(verifyData.orderNumber)}`;
            router.push(dest);
          },
          modal: {
            ondismiss: () => setSubmitting(false),
          },
        });
        rp.on("payment.failed", async (resp) => {
          await fetch("/api/checkout/payment-failed", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpayOrderId: data.razorpayOrderId,
              reason: resp?.error?.description || "Payment failed",
            }),
          });
          toast.error(resp?.error?.description || "Payment failed.");
          setSubmitting(false);
        });
        rp.open();
      } else {
        toast.error("Payment gateway script failed to load.");
        setSubmitting(false);
      }
    } catch {
      toast.error("Network error during checkout.");
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";
  const labelClass = "block text-xs font-semibold text-[#183F20]/80";

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <form onSubmit={handleCheckout} className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left 7 Cols: Warm Cream Shipping Address Card */}
        <div className="rounded-3xl border border-[#C6A64B]/30 bg-[#F7F7EF] p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-[#183F20]/10 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183F20] text-[#E2B448]">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#183F20]">
                Shipping Address
              </h2>
              <p className="text-xs text-stone-600">
                Enter your delivery details or pick a saved address.
              </p>
            </div>
          </div>

          {savedAddresses.length > 0 ? (
            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#245C28]">
                Select Saved Delivery Address ({savedAddresses.length})
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {savedAddresses.map((saved) => {
                  const isSelected = selectedAddressId === saved.id;
                  return (
                    <button
                      key={saved.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddressId(saved.id);
                        setAddress((prev) => ({
                          ...prev,
                          fullName: saved.full_name || prev.fullName,
                          phone: saved.phone || prev.phone,
                          line1: saved.address_line1 || "",
                          city: saved.city || "",
                          state: saved.state || "",
                          postalCode: saved.postal_code || "",
                          country: saved.country || "India",
                        }));
                      }}
                      className={`cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                        isSelected
                          ? "border-[#183F20] bg-white ring-2 ring-[#183F20]/15 shadow-xs"
                          : "border-[#183F20]/15 bg-white/75 hover:border-[#183F20]/40 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#183F20] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E2B448]">
                          {saved.label || "Saved"}
                        </span>
                        {saved.is_default && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#245C28]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-bold text-[#183F20]">
                        {saved.full_name}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-stone-600">
                        {saved.address_line1}
                      </p>
                      <p className="text-xs text-stone-500">
                        {saved.city}, {saved.state} — {saved.postal_code}
                      </p>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setSelectedAddressId("new");
                    setAddress((prev) => ({
                      ...prev,
                      line1: "",
                      city: "",
                      state: "",
                      postalCode: "",
                    }));
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-3.5 text-center transition-all ${
                    selectedAddressId === "new"
                      ? "border-[#183F20] bg-white ring-2 ring-[#183F20]/15"
                      : "border-[#183F20]/25 bg-white/50 hover:border-[#183F20]/50 hover:bg-white"
                  }`}
                >
                  <span className="text-xs font-bold text-[#183F20]">
                    + Use a Different Address
                  </span>
                  <span className="mt-0.5 text-[11px] text-stone-500">
                    Enter new delivery details below
                  </span>
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className={labelClass}>Full Name</label>
              <input
                required
                value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                placeholder="e.g. Rajesh Patel"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Phone Number</label>
              <input
                required
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className={labelClass}>Email Address (for order receipt)</label>
              <input
                type="email"
                required
                value={address.email}
                onChange={(e) => setAddress({ ...address, email: e.target.value })}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className={labelClass}>Street Address / House / Landmark</label>
              <input
                required
                value={address.line1}
                onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                placeholder="House no., building, street, landmark"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>City</label>
              <input
                required
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                placeholder="Ahmedabad"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>State</label>
              <input
                required
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                placeholder="Gujarat"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>PIN / Postal Code</label>
              <input
                required
                value={address.postalCode}
                onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                placeholder="380001"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Country</label>
              <input
                required
                value={address.country}
                onChange={(e) => setAddress({ ...address, country: e.target.value })}
                placeholder="India"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Order Summary Card */}
        <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
          <h2 className="font-serif text-xl font-bold text-[#183F20]">
            Order Summary
          </h2>

          <div className="mt-4 space-y-3 border-t border-stone-100 pt-4">
            {items.map((item) => {
              const imgSrc =
                item.imageUrl ||
                FALLBACK_IMAGES.get(item.slug) ||
                "/images/hero-ingredients.jpg";

              return (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={imgSrc}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-stone-100 bg-[#F7F7EF] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#183F20]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#183F20]">
                    {formatCurrency(item.price * item.quantity, "INR")}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 space-y-1.5 border-t border-stone-100 pt-4">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#183F20]/80">
              <Tag className="h-3.5 w-3.5 text-[#C6A64B]" />
              Coupon Code
            </label>
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="OPTIONAL COUPON CODE"
              className="w-full rounded-xl border border-stone-200 bg-[#F9F9F4] px-4 py-2.5 text-xs uppercase text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-sm">
            <div className="flex justify-between text-xs text-stone-600">
              <span>Subtotal</span>
              <span className="font-semibold text-[#183F20]">
                {formatCurrency(subtotal, "INR")}
              </span>
            </div>
            <div className="flex justify-between text-xs text-stone-600">
              <span>Domestic Shipping</span>
              <span className="font-semibold text-[#183F20]">
                {isDomestic
                  ? estimatedShipping === 0
                    ? "Free"
                    : formatCurrency(estimatedShipping, "INR")
                  : "Quote required"}
              </span>
            </div>
            {isDomestic &&
            Number(shippingConfig?.shippingFee || 0) > 0 &&
            Number(shippingConfig?.freeShippingThreshold || 0) > 0 &&
            subtotal < Number(shippingConfig.freeShippingThreshold) ? (
              <p className="text-[11px] text-[#245C28]">
                Add{" "}
                {formatCurrency(
                  Number(shippingConfig.freeShippingThreshold) - subtotal,
                  "INR"
                )}{" "}
                more for free shipping.
              </p>
            ) : null}
          </div>

          {!isDomestic ? (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              International freight is not auto-calculated.{" "}
              <Link href="/wholesale#quote-form" className="font-semibold underline">
                Submit an international shipping enquiry
              </Link>
              .
            </div>
          ) : null}

          <div className="mt-4 flex justify-between border-t border-stone-100 pt-4 text-base font-bold text-[#183F20]">
            <span>Estimated Total</span>
            <span>
              {formatCurrency(subtotal + (estimatedShipping || 0), "INR")}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || !isDomestic}
            className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#183F20] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4 text-[#E2B448]" />
            <span>{submitting ? "Processing..." : "Place Secure Order"}</span>
          </button>

          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#F7F7EF] p-3 text-[11px] leading-relaxed text-stone-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
            <span>
              Final prices, coupons, and stock are verified on the server before order confirmation.
            </span>
          </div>
        </div>
      </form>
    </>
  );
}
