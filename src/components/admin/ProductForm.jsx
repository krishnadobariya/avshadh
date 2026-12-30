"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { UNITS } from "@/config/constants";
import {
  addProductDocumentAction,
  addProductImageAction,
  addProductSpecAction,
  addProductVariantAction,
  deleteProductDocumentAction,
  deleteProductImageAction,
  deleteProductSpecAction,
  deleteProductVariantAction,
  upsertProductAction,
} from "@/actions/product.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function ProductForm({ product = null, categories = [] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    id: product?.id || "",
    category_id: product?.category_id || categories[0]?.id || "",
    name: product?.name || "",
    slug: product?.slug || "",
    sku: product?.sku || "",
    short_description: product?.short_description || "",
    description: product?.description || "",
    applications: product?.applications || "",
    packaging_details: product?.packaging_details || "",
    origin_country: product?.origin_country || "India",
    b2b_min_order_qty: product?.b2b_min_order_qty ?? 1,
    b2b_min_order_unit: product?.b2b_min_order_unit || "Metric Ton",
    is_b2c_enabled: product?.is_b2c_enabled ?? true,
    is_b2b_enabled: product?.is_b2b_enabled ?? true,
    is_published: product?.is_published ?? false,
    is_featured: product?.is_featured ?? false,
    meta_title: product?.meta_title || "",
    meta_description: product?.meta_description || "",
  });

  // Sub-entity states (when editing an existing product)
  const [variant, setVariant] = useState({
    label: "",
    packSize: 500,
    unit: "Gram",
    price: 0,
    currency: "INR",
    sku: "",
  });

  const [spec, setSpec] = useState({
    specKey: "",
    specValue: "",
    unit: "",
  });

  async function handleSaveProduct(e) {
    e.preventDefault();
    setSaving(true);
    const res = await upsertProductAction(form);
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to save product.");
      return;
    }

    toast.success(res.message);
    if (!form.id && res.data?.id) {
      router.push(`/admin/products/${res.data.id}`);
    } else {
      router.refresh();
    }
  }

  async function handleImageUpload(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const formData = new FormData(formEl);
    formData.append("productId", product.id);
    const res = await addProductImageAction(formData);
    if (!res.ok) {
      toast.error(res.error || "Failed to upload image.");
      return;
    }
    toast.success("Image added.");
    formEl.reset();
    router.refresh();
  }

  async function handleDocumentUpload(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const formData = new FormData(formEl);
    formData.append("productId", product.id);
    const res = await addProductDocumentAction(formData);
    if (!res.ok) {
      toast.error(res.error || "Failed to upload PDF.");
      return;
    }
    toast.success("Document uploaded.");
    formEl.reset();
    router.refresh();
  }

  async function handleAddVariant(e) {
    e.preventDefault();
    const res = await addProductVariantAction({
      productId: product.id,
      ...variant,
    });
    if (!res.ok) {
      toast.error(res.error || "Failed to add variant.");
      return;
    }
    toast.success("Variant added.");
    setVariant({ label: "", packSize: 500, unit: "Gram", price: 0, currency: "INR", sku: "" });
    router.refresh();
  }

  async function handleAddSpec(e) {
    e.preventDefault();
    const res = await addProductSpecAction({
      productId: product.id,
      ...spec,
    });
    if (!res.ok) {
      toast.error(res.error || "Failed to add specification.");
      return;
    }
    toast.success("Specification added.");
    setSpec({ specKey: "", specValue: "", unit: "" });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Core Product Details */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">
            {product ? `Edit Product: ${product.name}` : "Create New Product"}
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProduct} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Product Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Dehydrated Onion Powder"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Category</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Slug (auto if blank)</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="dehydrated-onion-powder"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">SKU</label>
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="AVS-ONP-01"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-sm font-medium text-stone-700">Short Description</label>
              <input
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-sm font-medium text-stone-700">Full Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Applications</label>
              <textarea
                rows={3}
                value={form.applications}
                onChange={(e) => setForm({ ...form, applications: e.target.value })}
                placeholder="Seasonings, soups, sauces, snack coatings..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Packaging Details</label>
              <textarea
                rows={3}
                value={form.packaging_details}
                onChange={(e) => setForm({ ...form, packaging_details: e.target.value })}
                placeholder="25kg multi-wall kraft bags with food-grade inner liner..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">B2B Minimum Order Qty</label>
              <input
                type="number"
                step="0.01"
                value={form.b2b_min_order_qty}
                onChange={(e) => setForm({ ...form, b2b_min_order_qty: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">B2B MOQ Unit</label>
              <select
                value={form.b2b_min_order_unit}
                onChange={(e) => setForm({ ...form, b2b_min_order_unit: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">SEO Meta Title</label>
              <input
                value={form.meta_title}
                onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">SEO Meta Description</label>
              <input
                value={form.meta_description}
                onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-2 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                Published
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_b2c_enabled}
                  onChange={(e) => setForm({ ...form, is_b2c_enabled: e.target.checked })}
                />
                B2C Retail Enabled
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_b2b_enabled}
                  onChange={(e) => setForm({ ...form, is_b2b_enabled: e.target.checked })}
                />
                B2B Wholesale Enabled
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                />
                Featured
              </label>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : product ? "Save Product Changes" : "Create Product"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {product?.id ? (
        <>
          {/* Images */}
          <Card>
            <CardHeader>
              <h3 className="text-base font-semibold text-[#183F20]">Product Images</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                {(product.product_images || []).map((img) => (
                  <div key={img.id} className="relative overflow-hidden rounded-lg border border-stone-200">
                    <img src={img.image_url} alt={img.alt_text || product.name} className="h-32 w-full object-cover" />
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProductImageAction(img.id);
                        router.refresh();
                      }}
                      className="absolute top-2 right-2 rounded bg-white/90 p-1 text-red-600 shadow"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleImageUpload} className="grid gap-3 sm:grid-cols-4">
                <input type="file" name="file" accept="image/*" className="text-sm" />
                <input name="imageUrl" placeholder="Or paste image URL" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
                <input name="altText" placeholder="Alt text" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
                <Button type="submit">Add Image</Button>
              </form>
            </CardContent>
          </Card>

          {/* Variants */}
          <Card>
            <CardHeader>
              <h3 className="text-base font-semibold text-[#183F20]">B2C Pack-Size Variants</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {(product.product_variants || []).map((v) => (
                  <div key={v.id} className="flex items-center justify-between rounded-lg border border-stone-200 px-4 py-2 text-sm">
                    <span>
                      <strong>{v.label}</strong> ({v.pack_size} {v.unit}) — {v.currency} {v.b2c_price}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProductVariantAction(v.id);
                        router.refresh();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddVariant} className="grid gap-3 sm:grid-cols-5">
                <input
                  value={variant.label}
                  onChange={(e) => setVariant({ ...variant, label: e.target.value })}
                  placeholder="Label (e.g. 500g Pouch)"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  required
                />
                <input
                  type="number"
                  step="0.01"
                  value={variant.packSize}
                  onChange={(e) => setVariant({ ...variant, packSize: e.target.value })}
                  placeholder="Size"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  required
                />
                <select
                  value={variant.unit}
                  onChange={(e) => setVariant({ ...variant, unit: e.target.value })}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  value={variant.price}
                  onChange={(e) => setVariant({ ...variant, price: e.target.value })}
                  placeholder="Price (INR)"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  required
                />
                <Button type="submit">Add Variant</Button>
              </form>
            </CardContent>
          </Card>

          {/* Verified Specifications */}
          <Card>
            <CardHeader>
              <h3 className="text-base font-semibold text-[#183F20]">Verified Technical Specifications</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {(product.product_specifications || []).map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-lg border border-stone-200 px-4 py-2 text-sm">
                    <span>
                      <strong>{s.spec_key}:</strong> {s.spec_value} {s.unit || ""}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProductSpecAction(s.id);
                        router.refresh();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddSpec} className="grid gap-3 sm:grid-cols-4">
                <input
                  value={spec.specKey}
                  onChange={(e) => setSpec({ ...spec, specKey: e.target.value })}
                  placeholder="Parameter (e.g. Moisture)"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  required
                />
                <input
                  value={spec.specValue}
                  onChange={(e) => setSpec({ ...spec, specValue: e.target.value })}
                  placeholder="Value (e.g. < 5.0)"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  required
                />
                <input
                  value={spec.unit}
                  onChange={(e) => setSpec({ ...spec, unit: e.target.value })}
                  placeholder="Unit (e.g. %)"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
                <Button type="submit">Add Specification</Button>
              </form>
            </CardContent>
          </Card>

          {/* Specification PDFs */}
          <Card>
            <CardHeader>
              <h3 className="text-base font-semibold text-[#183F20]">Specification PDFs</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {(product.documents || []).map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg border border-stone-200 px-4 py-2 text-sm">
                    <a href={doc.file_url} target="_blank" rel="noreferrer" className="font-medium text-[#245C28] hover:underline">
                      {doc.title} ({doc.document_type})
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProductDocumentAction(doc.id);
                        router.refresh();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleDocumentUpload} className="grid gap-3 sm:grid-cols-4">
                <input name="title" placeholder="Document title" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" required />
                <select name="documentType" className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm">
                  <option value="spec_sheet">Spec Sheet</option>
                  <option value="coa">COA</option>
                  <option value="msds">MSDS</option>
                  <option value="brochure">Brochure</option>
                </select>
                <input type="file" name="file" accept="application/pdf" className="text-sm" required />
                <Button type="submit">Upload PDF</Button>
              </form>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
