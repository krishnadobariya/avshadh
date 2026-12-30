"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IndianRupee, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { upsertSiteSettingAction } from "@/actions/admin.actions";
import { formatCurrency } from "@/utils/format";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AdminShippingClient({ initialConfig }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [shippingFee, setShippingFee] = useState(
    String(initialConfig?.shippingFee ?? 0)
  );
  const [freeThreshold, setFreeThreshold] = useState(
    String(initialConfig?.freeShippingThreshold ?? 0)
  );

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);

    const parsedFee = Math.max(0, Number(shippingFee || 0));
    const parsedThreshold = Math.max(0, Number(freeThreshold || 0));

    const res = await upsertSiteSettingAction({
      settingKey: "shipping_config",
      settingValue: {
        shippingFee: Number.isFinite(parsedFee) ? parsedFee : 0,
        freeShippingThreshold: Number.isFinite(parsedThreshold)
          ? parsedThreshold
          : 0,
      },
      isPublic: true,
    });

    setSaving(false);
    if (!res.ok) return toast.error(res.error || "Failed to save shipping settings.");
    toast.success("Shipping charge settings updated.");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";

  const feeNum = Math.max(0, Number(shippingFee || 0));
  const thresholdNum = Math.max(0, Number(freeThreshold || 0));

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="rounded-3xl border-[#183F20]/10 shadow-sm lg:col-span-7">
        <CardHeader className="border-b border-[#183F20]/10 bg-[#F7F7EF]/60 px-6 py-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#183F20]">
            <Truck className="h-5 w-5 text-[#245C28]" />
            Domestic Retail Shipping Rule
          </h2>
          <p className="text-xs text-[#183F20]/65">
            Set the delivery fee applied at retail checkout. If left at{" "}
            <strong>0</strong>, all domestic orders ship free.
          </p>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                Standard Shipping Charge (INR ₹)
              </label>
              <div className="relative">
                <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#183F20]/45" />
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={shippingFee}
                  onChange={(e) => setShippingFee(e.target.value)}
                  placeholder="0"
                  className={`${inputClass} pl-10`}
                />
              </div>
              <p className="text-xs text-stone-500">
                Enter <code className="font-mono">0</code> for free shipping on
                every order, or enter a flat delivery fee (e.g.{" "}
                <code className="font-mono">99</code>).
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                Free Shipping Above Order Total (INR ₹, Optional)
              </label>
              <div className="relative">
                <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#183F20]/45" />
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={freeThreshold}
                  onChange={(e) => setFreeThreshold(e.target.value)}
                  placeholder="0"
                  className={`${inputClass} pl-10`}
                />
              </div>
              <p className="text-xs text-stone-500">
                Enter <code className="font-mono">0</code> to always apply the
                flat shipping charge above, or set a threshold like{" "}
                <code className="font-mono">1500</code> for free shipping above
                that amount.
              </p>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Shipping Charge"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-3xl border-[#183F20]/10 bg-[#F7F7EF]/60 shadow-sm lg:col-span-5">
        <CardHeader className="border-b border-[#183F20]/10 px-6 py-4">
          <h2 className="text-base font-semibold text-[#183F20]">
            Live Checkout Preview
          </h2>
        </CardHeader>
        <CardContent className="space-y-4 p-6 text-sm text-[#183F20]">
          <div className="rounded-2xl bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Current Policy
            </p>
            <p className="mt-1.5 font-serif text-xl font-bold text-[#183F20]">
              {feeNum === 0
                ? "Free Shipping (₹0.00)"
                : `${formatCurrency(feeNum, "INR")} Flat Shipping`}
            </p>
            {feeNum > 0 && thresholdNum > 0 ? (
              <p className="mt-1 text-xs text-[#245C28]">
                Waived automatically on orders of{" "}
                <strong>{formatCurrency(thresholdNum, "INR")}</strong> or more.
              </p>
            ) : feeNum > 0 ? (
              <p className="mt-1 text-xs text-stone-600">
                Applied to all domestic retail orders regardless of subtotal.
              </p>
            ) : (
              <p className="mt-1 text-xs text-[#245C28]">
                No shipping fee will be added at checkout.
              </p>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#183F20]/10 bg-white p-4 text-xs text-stone-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
            <span>
              Shipping charges are verified server-side during order creation
              and Razorpay payment verification.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
