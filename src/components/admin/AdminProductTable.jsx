"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Edit, Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteProductAction,
  toggleProductPublishAction,
} from "@/actions/product.actions";
import { formatCurrency } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateFeedback";
import { Button } from "@/components/ui/Button";

export function AdminProductTable({ products = [] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);

  async function handleTogglePublish(product) {
    setBusyId(product.id);
    const res = await toggleProductPublishAction(product.id, !product.is_published);
    setBusyId(null);

    if (!res.ok) {
      toast.error(res.error || "Failed to update status.");
      return;
    }

    toast.success(res.message);
    router.refresh();
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(product.id);
    const res = await deleteProductAction(product.id);
    setBusyId(null);

    if (!res.ok) {
      toast.error(res.error || "Failed to delete product.");
      return;
    }

    toast.success("Product deleted.");
    router.refresh();
  }

  if (!products.length) {
    return (
      <EmptyState
        title="No products in Supabase yet"
        description="Click 'Add Product' to create your first product (e.g. DDGS, Onion Powder, Tomato Powder)."
        action={
          <Link href="/admin/products/new">
            <Button>Add Product</Button>
          </Link>
        }
      />
    );
  }

  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-5 py-3">Product</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">B2C Starting</th>
              <th className="px-5 py-3">B2B MOQ</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-stone-50/60">
                <td className="px-5 py-3.5 font-medium text-stone-900">
                  {product.name}
                  <span className="block text-xs font-normal text-stone-500">
                    /{product.slug}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-stone-600">
                  {product.category || "—"}
                </td>
                <td className="px-5 py-3.5 text-stone-700">
                  {product.retail_price !== null
                    ? formatCurrency(product.retail_price, product.currency)
                    : "Quote only"}
                </td>
                <td className="px-5 py-3.5 text-stone-600">
                  {product.moq || "—"}
                </td>
                <td className="px-5 py-3.5">
                  <Badge tone={product.is_published ? "emerald" : "amber"}>
                    {product.is_published ? "Published" : "Draft"}
                  </Badge>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleTogglePublish(product)}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100"
                      title={product.is_published ? "Unpublish" : "Publish"}
                    >
                      {product.is_published ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                    <Link
                      href={`/admin/products/${product.id}`}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100"
                      title="Edit product"
                    >
                      <Edit className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleDelete(product)}
                      className="rounded-lg border border-stone-200 p-1.5 text-red-600 hover:bg-red-50"
                      title="Delete product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
