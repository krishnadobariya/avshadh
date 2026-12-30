"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Edit,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteProductAction,
  toggleProductPublishAction,
} from "@/actions/product.actions";
import { formatCurrency } from "@/utils/format";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";

const FALLBACK_IMAGES = new Map(
  AVSHDH_PRODUCT_RANGE.map((p) => [p.slug, p.image])
);

export function AdminProductTable({ products = [] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [query, setQuery] = useState("");

  async function handleTogglePublish(product) {
    setBusyId(product.id);
    const res = await toggleProductPublishAction(
      product.id,
      !product.is_published
    );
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

  const q = query.trim().toLowerCase();
  const filtered = products.filter(
    (p) =>
      !q ||
      p.name?.toLowerCase().includes(q) ||
      p.slug?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
  );

  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-white px-6 py-16 text-center">
        <p className="font-serif text-xl font-bold text-[#183F20]">
          No products in Supabase yet
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-stone-500 sm:text-sm">
          Click &quot;Add Product&quot; to create your first product.
        </p>
        <Link
          href="/admin/products/new"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#245C28]"
        >
          <Plus className="h-4 w-4 text-[#E2B448]" />
          Add Product
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar: Search + Grid/Table Switcher */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, slugs, categories..."
            className="w-full rounded-xl border border-stone-200 bg-[#F9F9F4] py-2 pr-4 pl-10 text-xs text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs font-medium text-stone-500">
            Showing {filtered.length} of {products.length}
          </span>

          <div className="inline-flex rounded-xl border border-stone-200 bg-[#F7F7EF] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "grid"
                  ? "bg-[#183F20] text-white shadow-2xs"
                  : "text-stone-600 hover:text-[#183F20]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "table"
                  ? "bg-[#183F20] text-white shadow-2xs"
                  : "text-stone-600 hover:text-[#183F20]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>

      {viewMode === "grid" ? (
        /* Grid View */
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => {
            const imgSrc =
              product.image_url ||
              FALLBACK_IMAGES.get(product.slug) ||
              "/images/hero-ingredients.jpg";

            return (
              <div
                key={product.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition-all hover:border-[#E2B448] hover:shadow-md"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-[#F7F7EF]">
                    <img
                      src={imgSrc}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-xs ${
                        product.is_published
                          ? "bg-[#183F20] text-[#E2B448]"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {product.is_published ? "Published" : "Draft"}
                    </span>
                  </div>

                  <div className="p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#245C28]">
                      {product.category || "Uncategorized"}
                    </p>
                    <h3 className="mt-1 line-clamp-2 font-serif text-base font-bold text-[#183F20]">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] text-stone-400">
                      /{product.slug}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                      <div>
                        <p className="text-[10px] uppercase text-stone-400">
                          B2C Starting
                        </p>
                        <p className="font-bold text-[#183F20]">
                          {product.retail_price !== null
                            ? formatCurrency(product.retail_price, product.currency)
                            : "Quote only"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase text-stone-400">
                          B2B MOQ
                        </p>
                        <p className="font-semibold text-stone-700">
                          {product.moq || "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-stone-100 bg-[#F9F9F4] px-4 py-2.5">
                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => handleTogglePublish(product)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      product.is_published
                        ? "bg-[#EEF2E6] text-[#183F20] hover:bg-[#183F20] hover:text-white"
                        : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                    }`}
                    title={product.is_published ? "Published (Click to unpublish)" : "Draft (Click to publish)"}
                  >
                    {product.is_published ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Live
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Draft
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:border-[#183F20]"
                      title="Edit product"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      Edit
                    </Link>

                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleDelete(product)}
                      className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-stone-200 bg-white p-1.5 text-red-600 transition-colors hover:bg-red-50"
                      title="Delete product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View with Product Images */
        <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-[#F7F7EF] text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">B2C Starting</th>
                  <th className="px-5 py-3.5">B2B MOQ</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((product) => {
                  const imgSrc =
                    product.image_url ||
                    FALLBACK_IMAGES.get(product.slug) ||
                    "/images/hero-ingredients.jpg";

                  return (
                    <tr key={product.id} className="hover:bg-[#F7F7EF]/40">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={imgSrc}
                            alt={product.name}
                            className="h-12 w-12 shrink-0 rounded-xl border border-stone-200 bg-[#F7F7EF] object-cover"
                          />
                          <div>
                            <p className="font-semibold text-[#183F20]">
                              {product.name}
                            </p>
                            <span className="block text-xs text-stone-400">
                              /{product.slug}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#EEF2E6] px-2.5 py-1 text-xs font-medium text-[#183F20]">
                          {product.category || "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#183F20]">
                        {product.retail_price !== null
                          ? formatCurrency(product.retail_price, product.currency)
                          : "Quote only"}
                      </td>
                      <td className="px-5 py-3.5 text-stone-600">
                        {product.moq || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                            product.is_published
                              ? "bg-[#EEF2E6] text-[#183F20]"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {product.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => handleTogglePublish(product)}
                            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                              product.is_published
                                ? "border-[#183F20]/20 bg-[#EEF2E6] text-[#183F20] hover:bg-[#183F20] hover:text-white"
                                : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                            }`}
                            title={product.is_published ? "Published (Click to unpublish)" : "Draft (Click to publish)"}
                          >
                            {product.is_published ? (
                              <Eye className="h-4 w-4" />
                            ) : (
                              <EyeOff className="h-4 w-4" />
                            )}
                          </button>

                          <Link
                            href={`/admin/products/${product.id}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 bg-white text-[#183F20] transition-colors hover:border-[#183F20] hover:bg-[#F7F7EF]"
                            title="Edit product"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => handleDelete(product)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-white text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
