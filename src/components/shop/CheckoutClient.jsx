"use client";

import Script from "next/script";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/utils/format";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateFeedback";

export function CheckoutClient({ savedAddresses = [], userEmail = "" }) {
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
  const [address, setAddress] = useState({
    fullName: defaultAddr?.full_name || "",
    phone: defaultAddr?.phone || "",
    line1: defaultAddr?.address_line1 || "",
    city: defaultAddr?.city || "",
    state: defaultAddr?.state || "",
    postalCode: defaultAddr?.postal_code || "",
    country: defaultAddr?.country || "India",
  });

  const subtotal = useMemo(() => getSubtotal(), [getSubtotal, items]);
  const isDomestic = address.country.trim().toLowerCase() === "india";
  const estimatedShipping = isDomestic ? (subtotal >= 1500 ? 0 : 99) : null;

  if (!items.length) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add items from the retail shop before checking out."
        action={
          <Link href="/shop">
            <Button>Go to Retail Shop</Button>
          </Link>
        }
      />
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
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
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
        router.push(`/orders/${data.orderId}`);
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
            email: userEmail,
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
                items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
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
            router.push(`/orders/${verifyData.orderId}`);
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

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-lg font-semibold text-[#183F20]">Shipping Address</h2>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <input
              required
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              placeholder="Full Name"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              placeholder="Phone Number"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={address.line1}
              onChange={(e) => setAddress({ ...address, line1: e.target.value })}
              placeholder="Street Address / House / Landmark"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              required
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              placeholder="City"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
              placeholder="State"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={address.postalCode}
              onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
              placeholder="PIN / Postal Code"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={address.country}
              onChange={(e) => setAddress({ ...address, country: e.target.value })}
              placeholder="Country"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <h2 className="text-lg font-semibold text-[#183F20]">Order Summary</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-stone-700">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>{formatCurrency(item.price * item.quantity, "INR")}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 border-t border-stone-200 pt-3">
              <label className="text-xs font-medium text-stone-600">Coupon Code</label>
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Optional coupon code"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm uppercase"
              />
            </div>

            <div className="space-y-1 border-t border-stone-200 pt-3 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal, "INR")}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Domestic Shipping</span>
                <span>
                  {isDomestic
                    ? estimatedShipping === 0
                      ? "Free"
                      : formatCurrency(estimatedShipping, "INR")
                    : "Quote required"}
                </span>
              </div>
            </div>

            {!isDomestic ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                International freight is not auto-calculated.{" "}
                <Link href="/wholesale#quote-form" className="font-semibold underline">
                  Submit an international shipping enquiry
                </Link>
                .
              </div>
            ) : null}

            <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-[#183F20]">
              <span>Estimated Total</span>
              <span>
                {formatCurrency(subtotal + (estimatedShipping || 0), "INR")}
              </span>
            </div>

            <p className="text-xs text-stone-500">
              Final prices, coupons, and stock are verified on the server before order confirmation.
            </p>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={submitting || !isDomestic}
            >
              {submitting ? "Processing..." : "Place Secure Order"}
            </Button>
          </CardContent>
        </Card>
      </form>
    </>
  );
}
