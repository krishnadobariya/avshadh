"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { createQuotationAction } from "@/actions/wholesale.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AdminQuotationForm({ enquiry, hasExistingQuotes = false }) {
  const router = useRouter();
  const [open, setOpen] = useState(!hasExistingQuotes);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    enquiryId: enquiry.id,
    description: enquiry.product_interest,
    quantity: enquiry.quantity || 1,
    unit: enquiry.unit || "Metric Ton",
    unitPrice: 0,
    currency: enquiry.country === "India" ? "INR" : "USD",
    incoterm: enquiry.incoterm || "FOB",
    validUntil: "",
    notes: "",
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const res = await createQuotationAction(form);
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to create quotation.");
      return;
    }

    toast.success(res.message);
    if (hasExistingQuotes) {
      setOpen(false);
    }
    router.refresh();
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-dashed border-[#183F20]/20 bg-[#F7F7EF]/60 px-6 py-4">
        <div>
          <p className="text-sm font-semibold text-[#183F20]">
            Need to send a revised price or updated terms?
          </p>
          <p className="text-xs text-stone-500">
            Create an updated quotation for {enquiry.company_name}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#183F20] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#245C28]"
        >
          <Plus className="h-3.5 w-3.5 text-[#E2B448]" />
          Send Revised Quotation
        </button>
      </div>
    );
  }

  return (
    <Card className="rounded-3xl border-[#183F20]/10 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-[#183F20]/10 bg-[#F7F7EF]/60 px-6 py-4">
        <h2 className="text-lg font-semibold text-[#183F20]">
          {hasExistingQuotes
            ? "Send Revised Quotation"
            : "Create Negotiated Quotation"}
        </h2>
        {hasExistingQuotes && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-200/60"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-sm font-medium text-stone-700">Product / Line Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Quantity</label>
            <input
              type="number"
              step="0.01"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Unit</label>
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Metric Ton">Metric Ton</option>
              <option value="Kilogram">Kilogram</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Negotiated Unit Price</label>
            <input
              type="number"
              step="0.01"
              value={form.unitPrice}
              onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Incoterm</label>
            <input
              value={form.incoterm}
              onChange={(e) => setForm({ ...form, incoterm: e.target.value })}
              placeholder="FOB / CIF / Ex-Works"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Valid Until</label>
            <input
              type="date"
              value={form.validUntil}
              onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-sm font-medium text-stone-700">Terms &amp; Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Payment terms, lead time, packaging confirmation..."
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Sending Quotation..." : "Send Quotation to Buyer"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
