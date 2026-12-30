"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, MapPin, Phone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAddressAction, saveAddressAction } from "@/actions/customer.actions";

export function AddressBookClient({ addresses = [], userProfile = null }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [addressLabel, setAddressLabel] = useState("Home");

  async function handleSave(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSaving(true);
    const fd = new FormData(form);
    const res = await saveAddressAction({
      label: fd.get("label") || addressLabel,
      fullName: fd.get("fullName"),
      phone: fd.get("phone"),
      addressLine1: fd.get("addressLine1"),
      addressLine2: fd.get("addressLine2"),
      city: fd.get("city"),
      state: fd.get("state"),
      postalCode: fd.get("postalCode"),
      country: fd.get("country"),
      isDefault: fd.get("isDefault") === "on",
    });
    setSaving(false);

    if (!res.ok) return toast.error(res.error);
    toast.success("Address saved.");
    form.reset();
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";
  const labelClass = "block text-xs font-semibold text-[#183F20]/80";

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      {/* Left 5 Cols: Add Shipping Address Form */}
      <div className="rounded-3xl border border-[#C6A64B]/30 bg-[#F7F7EF] p-6 shadow-sm sm:p-7 lg:col-span-5">
        <div className="flex items-center gap-2.5 border-b border-[#183F20]/10 pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#183F20] text-[#E2B448]">
            <Plus className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-[#183F20]">
              Add New Address
            </h2>
            <p className="text-xs text-stone-600">
              Enter recipient and delivery details.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label className={labelClass}>Address Name / Label</label>
            <div className="flex flex-wrap gap-1.5 pb-1">
              {["Home", "Office", "Warehouse", "Factory"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAddressLabel(preset)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    addressLabel === preset
                      ? "bg-[#183F20] text-white"
                      : "border border-[#183F20]/15 bg-white text-[#183F20]/75 hover:bg-[#183F20]/10"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              name="label"
              required
              value={addressLabel}
              onChange={(e) => setAddressLabel(e.target.value)}
              placeholder="e.g. Home, Office, Warehouse, Farm"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Full Name</label>
            <input
              name="fullName"
              defaultValue={userProfile?.full_name || ""}
              required
              placeholder="e.g. Rajesh Patel"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Phone Number</label>
            <input
              name="phone"
              defaultValue={userProfile?.phone || ""}
              required
              placeholder="+91 98765 43210"
              className={inputClass}
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className={labelClass}>Street Address / Building</label>
            <input
              name="addressLine1"
              required
              placeholder="House no., street, landmark"
              className={inputClass}
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className={labelClass}>Apartment / Area (Optional)</label>
            <input
              name="addressLine2"
              placeholder="Sector, locality, floor"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>City</label>
            <input
              name="city"
              required
              placeholder="Ahmedabad"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>State</label>
            <input
              name="state"
              required
              placeholder="Gujarat"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>PIN / Postal Code</label>
            <input
              name="postalCode"
              required
              placeholder="380001"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Country</label>
            <input
              name="country"
              defaultValue={userProfile?.country || "India"}
              required
              placeholder="India"
              className={inputClass}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-medium text-[#183F20] sm:col-span-2">
            <input
              type="checkbox"
              name="isDefault"
              className="h-4 w-4 rounded border-stone-300 accent-[#183F20]"
            />
            Set as default shipping address
          </label>

          <div className="pt-2 sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#183F20] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Address"}
            </button>
          </div>
        </form>
      </div>

      {/* Right 7 Cols: Saved Addresses */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-[#183F20]">
            Saved Addresses ({addresses.length})
          </h2>
        </div>

        {addresses.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-[#F7F7EF]/50 px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
              <MapPin className="h-5 w-5" />
            </div>
            <p className="mt-3 font-serif text-base font-bold text-[#183F20]">
              No saved addresses yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-stone-500">
              Add your delivery address on the left so you can check out faster next time.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all ${
                  addr.is_default
                    ? "border-[#183F20]/40 ring-1 ring-[#183F20]/10"
                    : "border-stone-200/80 hover:border-[#E2B448]"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="inline-block rounded-full bg-[#183F20] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E2B448]">
                        {addr.label || "Saved Address"}
                      </span>
                      <p className="font-serif text-base font-bold text-[#183F20]">
                        {addr.full_name}
                      </p>
                    </div>
                    {addr.is_default ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EEF2E6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#183F20]">
                        <CheckCircle2 className="h-3 w-3 text-[#245C28]" />
                        Default
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs leading-relaxed text-stone-600">
                    {addr.address_line1}
                    {addr.address_line2 ? `, ${addr.address_line2}` : ""}
                  </p>
                  <p className="text-xs font-medium text-stone-700">
                    {addr.city}, {addr.state} — {addr.postal_code}
                  </p>
                  <p className="text-xs text-stone-500">{addr.country}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183F20]/80">
                    <Phone className="h-3.5 w-3.5 text-[#245C28]" />
                    {addr.phone}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteAddressAction(addr.id);
                      toast.success("Address removed.");
                      router.refresh();
                    }}
                    aria-label="Delete address"
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
