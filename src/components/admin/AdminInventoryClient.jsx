"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UNITS } from "@/config/constants";
import { adjustInventoryAction } from "@/actions/admin.actions";
import { formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AdminInventoryClient({ stock = [], movements = [], products = [] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const variants = selectedProduct?.product_variants || [];

  const lowStock = stock.filter(
    (s) => Number(s.quantity_available) <= Number(s.reorder_level || 0)
  );

  async function handleAdjust(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSaving(true);
    const fd = new FormData(form);
    const res = await adjustInventoryAction({
      productId: fd.get("productId"),
      variantId: fd.get("variantId") || null,
      movementType: fd.get("movementType"),
      quantity: fd.get("quantity"),
      unit: fd.get("unit"),
      reorderLevel: fd.get("reorderLevel"),
      warehouseLocation: fd.get("warehouseLocation"),
      note: fd.get("note"),
    });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to adjust inventory.");
      return;
    }
    toast.success("Inventory updated.");
    form.reset();
    setSelectedProductId("");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Low Stock Alert */}
      {lowStock.length > 0 ? (
        <Card className="border-amber-300 bg-amber-50/70">
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold text-amber-900">
              Low Stock Alerts ({lowStock.length})
            </h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {lowStock.map((item) => (
                <Badge key={item.id} tone="amber">
                  {item.products?.name}: {item.quantity_available} {item.unit}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Stock Adjustment Form */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Stock Adjustment</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdjust} className="grid gap-3 sm:grid-cols-3">
            <select
              name="productId"
              required
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              name="variantId"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Base Product (All Variants)</option>
              {variants.map((v) => (
                <option key={v.id} value={v.id}>{v.label}</option>
              ))}
            </select>

            <select
              name="movementType"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="purchase">Stock Purchase (+)</option>
              <option value="adjustment">Stock Adjustment (Exact)</option>
              <option value="reservation">Stock Reservation</option>
              <option value="release">Release Reservation</option>
              <option value="dispatch">Dispatched Stock (-)</option>
            </select>

            <input
              type="number"
              step="0.01"
              name="quantity"
              required
              placeholder="Quantity"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />

            <select
              name="unit"
              defaultValue="Kilogram"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>

            <input
              type="number"
              step="0.01"
              name="reorderLevel"
              placeholder="Low-stock reorder level"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />

            <input
              name="warehouseLocation"
              placeholder="Warehouse location"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />

            <input
              name="note"
              placeholder="Adjustment reason / batch reference"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2"
            />

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Apply Stock Update"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Current Stock Table */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Current Stock</h2>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Available</th>
                <th className="px-5 py-3">Reorder Level</th>
                <th className="px-5 py-3">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {stock.map((row) => (
                <tr key={row.id}>
                  <td className="px-5 py-3 font-medium text-stone-900">
                    {row.products?.name || "—"}
                    {row.product_variants?.label ? ` (${row.product_variants.label})` : ""}
                  </td>
                  <td className="px-5 py-3 font-semibold text-[#183F20]">
                    {row.quantity_available} {row.unit}
                  </td>
                  <td className="px-5 py-3 text-stone-600">
                    {row.reorder_level} {row.unit}
                  </td>
                  <td className="px-5 py-3 text-stone-600">
                    {row.warehouse_location || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Stock Movement Log */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Recent Stock Movements</h2>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {movements.map((m) => (
            <div key={m.id} className="flex flex-wrap justify-between border-b border-stone-100 py-2">
              <span>
                <strong className="uppercase">{m.movement_type}</strong> ·{" "}
                {m.inventory?.products?.name || "Product"} ({m.quantity_change} {m.unit})
                {m.note ? ` — ${m.note}` : ""}
              </span>
              <span className="text-xs text-stone-500">{formatDate(m.created_at)}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
