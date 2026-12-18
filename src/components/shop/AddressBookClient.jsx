"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAddressAction, saveAddressAction } from "@/actions/customer.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AddressBookClient({ addresses = [] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const res = await saveAddressAction({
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
    e.currentTarget.reset();
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Add Shipping Address</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid gap-3 sm:grid-cols-2">
            <input name="fullName" required placeholder="Full Name" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="phone" required placeholder="Phone Number" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="addressLine1" required placeholder="Address Line 1" className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2" />
            <input name="addressLine2" placeholder="Address Line 2 (Optional)" className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2" />
            <input name="city" required placeholder="City" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="state" required placeholder="State" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="postalCode" required placeholder="PIN / Postal Code" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="country" defaultValue="India" required placeholder="Country" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" name="isDefault" />
              Set as default shipping address
            </label>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Address"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((addr) => (
          <Card key={addr.id}>
            <CardContent className="flex items-start justify-between gap-3 p-5 text-sm">
              <div className="space-y-1">
                <p className="font-semibold text-[#183F20]">{addr.full_name}</p>
                <p className="text-stone-600">{addr.address_line1}</p>
                <p className="text-stone-600">
                  {addr.city}, {addr.state} {addr.postal_code}
                </p>
                <p className="text-stone-500">{addr.country} · {addr.phone}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteAddressAction(addr.id);
                  router.refresh();
                }}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
