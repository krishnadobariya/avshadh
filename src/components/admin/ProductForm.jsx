"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { UNITS } from "@/config/constants";
import {
  addProductImageAction,
  addProductSpecAction,
  deleteProductImageAction,
  deleteProductSpecAction,
  upsertProductAction,
} from "@/actions/product.actions";
import { getEnrichedProductDetails } from "@/lib/product-details";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

function normalizeDetailSections(raw) {
  const ds = raw && typeof raw === "object" ? raw : {};
  return {
    highlights: Array.isArray(ds.highlights) ? ds.highlights : [],
    applications: Array.isArray(ds.applications) ? ds.applications : [],
    qualityPoints: Array.isArray(ds.qualityPoints) ? ds.qualityPoints : [],
    assurancePoints: Array.isArray(ds.assurancePoints) ? ds.assurancePoints : [],
    faqs: Array.isArray(ds.faqs) ? ds.faqs : [],
  };
}

export function ProductForm({ product = null, categories = [] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [specKey, setSpecKey] = useState("");
  const [specValue, setSpecValue] = useState("");
  const [specUnit, setSpecUnit] = useState("");
  const [addingSpec, setAddingSpec] = useState(false);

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
    detail_sections: normalizeDetailSections(product?.detail_sections),
  });

  function handleFillTemplate() {
    const catName =
      categories.find((c) => c.id === form.category_id)?.name ||
      product?.categories?.name ||
      "";
    const template = getEnrichedProductDetails({
      ...form,
      category: catName,
    });
    setForm((prev) => ({
      ...prev,
      short_description: prev.short_description || template.summary,
      description: prev.description || template.description,
      packaging_details: prev.packaging_details || template.packaging,
      detail_sections: {
        highlights: template.highlights,
        applications: template.applications,
        qualityPoints: template.qualityPoints,
        assurancePoints: [
          {
            title: "Vetted Processing Partners",
            desc: "Sourced directly from certified dehydrators and spray-drying facilities across India.",
          },
          {
            title: "Consistent Year-Round Supply",
            desc: "Reliable inventory for both B2B contract manufacturing and B2C retail orders.",
          },
          {
            title: "Export-Ready Documentation",
            desc: "Supplied with batch COA, FSSAI compliance, and custom palletization on request.",
          },
        ],
        faqs: template.faqs,
      },
    }));
    toast.success("Loaded recommended template. Review and click Save Product Changes.");
  }

  async function handleAddSpec(e) {
    e.preventDefault();
    if (!product?.id || !specKey.trim() || !specValue.trim()) return;
    setAddingSpec(true);
    const res = await addProductSpecAction({
      productId: product.id,
      specKey,
      specValue,
      unit: specUnit,
    });
    setAddingSpec(false);
    if (!res.ok) {
      toast.error(res.error || "Failed to add specification.");
      return;
    }
    toast.success("Specification added.");
    setSpecKey("");
    setSpecValue("");
    setSpecUnit("");
    router.refresh();
  }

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

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#183F20]/15 bg-[#F7F7EF] p-4">
              <div>
                <p className="text-sm font-semibold text-[#183F20]">
                  Rich Product Page Sections (Highlights, Applications, Quality &amp; FAQs)
                </p>
                <p className="text-xs text-stone-600">
                  All sections below are stored in the database and editable per product.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleFillTemplate}>
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Fill Recommended Template
              </Button>
            </div>

            {/* Key Highlights */}
            <div className="sm:col-span-2 space-y-2 rounded-xl border border-stone-200 p-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-[#183F20]">
                  Key Highlights ({form.detail_sections.highlights.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      detail_sections: {
                        ...prev.detail_sections,
                        highlights: [
                          ...prev.detail_sections.highlights,
                          { label: "", value: "" },
                        ],
                      },
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#245C28] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Highlight
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {form.detail_sections.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={h.label}
                      onChange={(e) => {
                        const next = [...form.detail_sections.highlights];
                        next[i] = { ...next[i], label: e.target.value };
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, highlights: next },
                        }));
                      }}
                      placeholder="Label (e.g. Grade)"
                      className="w-1/3 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      value={h.value}
                      onChange={(e) => {
                        const next = [...form.detail_sections.highlights];
                        next[i] = { ...next[i], value: e.target.value };
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, highlights: next },
                        }));
                      }}
                      placeholder="Value (e.g. Grade A+)"
                      className="flex-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = form.detail_sections.highlights.filter((_, idx) => idx !== i);
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, highlights: next },
                        }));
                      }}
                      className="cursor-pointer p-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Application Cards */}
            <div className="sm:col-span-2 space-y-2 rounded-xl border border-stone-200 p-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-[#183F20]">
                  Application Cards ({form.detail_sections.applications.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      detail_sections: {
                        ...prev.detail_sections,
                        applications: [
                          ...prev.detail_sections.applications,
                          { title: "", desc: "" },
                        ],
                      },
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#245C28] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Application
                </button>
              </div>
              <div className="space-y-2">
                {form.detail_sections.applications.map((app, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-12 items-start">
                    <input
                      value={app.title}
                      onChange={(e) => {
                        const next = [...form.detail_sections.applications];
                        next[i] = { ...next[i], title: e.target.value };
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, applications: next },
                        }));
                      }}
                      placeholder="Title (e.g. Spice Blends)"
                      className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                    />
                    <input
                      value={app.desc}
                      onChange={(e) => {
                        const next = [...form.detail_sections.applications];
                        next[i] = { ...next[i], desc: e.target.value };
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, applications: next },
                        }));
                      }}
                      placeholder="Description..."
                      className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs sm:col-span-7"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = form.detail_sections.applications.filter((_, idx) => idx !== i);
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, applications: next },
                        }));
                      }}
                      className="cursor-pointer p-1.5 text-red-600 hover:text-red-700 sm:col-span-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quality & Standards */}
            <div className="sm:col-span-2 space-y-2 rounded-xl border border-stone-200 p-4">
              <label className="text-sm font-semibold text-[#183F20]">
                Quality &amp; Standards (one bullet per line)
              </label>
              <textarea
                rows={4}
                value={form.detail_sections.qualityPoints.join("\n")}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    detail_sections: {
                      ...p.detail_sections,
                      qualityPoints: e.target.value.split("\n"),
                    },
                  }))
                }
                placeholder="Enter quality standards, one per line..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
            </div>

            {/* FAQs */}
            <div className="sm:col-span-2 space-y-2 rounded-xl border border-stone-200 p-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-[#183F20]">
                  Frequently Asked Questions ({form.detail_sections.faqs.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      detail_sections: {
                        ...prev.detail_sections,
                        faqs: [...prev.detail_sections.faqs, { q: "", a: "" }],
                      },
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#245C28] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add FAQ
                </button>
              </div>
              <div className="space-y-2">
                {form.detail_sections.faqs.map((faq, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-12 items-start">
                    <input
                      value={faq.q}
                      onChange={(e) => {
                        const next = [...form.detail_sections.faqs];
                        next[i] = { ...next[i], q: e.target.value };
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, faqs: next },
                        }));
                      }}
                      placeholder="Question..."
                      className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs sm:col-span-5"
                    />
                    <input
                      value={faq.a}
                      onChange={(e) => {
                        const next = [...form.detail_sections.faqs];
                        next[i] = { ...next[i], a: e.target.value };
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, faqs: next },
                        }));
                      }}
                      placeholder="Answer..."
                      className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs sm:col-span-6"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = form.detail_sections.faqs.filter((_, idx) => idx !== i);
                        setForm((p) => ({
                          ...p,
                          detail_sections: { ...p.detail_sections, faqs: next },
                        }));
                      }}
                      className="cursor-pointer p-1.5 text-red-600 hover:text-red-700 sm:col-span-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : product ? "Save Product Changes" : "Create Product"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Product Images */}
      {product?.id ? (
        <Card className="overflow-hidden rounded-3xl border-stone-200/80 shadow-xs">
            <CardHeader className="border-b border-stone-100 bg-[#F7F7EF]/80 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#183F20] text-[#E2B448]">
                  <ImagePlus className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#183F20]">Product Images</h3>
                  <p className="text-xs text-stone-500">
                    Upload a product photo or paste an image URL
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 p-6">
              {(product.product_images || []).length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                  {(product.product_images || []).map((img) => (
                    <div
                      key={img.id}
                      className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-[#F9F9F4] shadow-xs"
                    >
                      <img
                        src={img.image_url}
                        alt={img.alt_text || product.name}
                        className="h-36 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        title="Delete image"
                        onClick={async () => {
                          await deleteProductImageAction(img.id);
                          router.refresh();
                        }}
                        className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-white/95 text-red-600 shadow-sm transition-colors hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-stone-200 bg-[#F9F9F4] px-4 py-6 text-center text-xs text-stone-500">
                  No images uploaded yet.
                </p>
              )}

              <form
                onSubmit={handleImageUpload}
                className="grid items-center gap-3 rounded-2xl border border-stone-200/80 bg-[#F9F9F4] p-4 sm:grid-cols-12"
              >
                <input
                  type="file"
                  name="file"
                  accept="image/*"
                  className="text-xs text-stone-600 file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-[#183F20]/10 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-[#183F20] hover:file:bg-[#183F20] hover:file:text-white sm:col-span-4"
                />
                <input
                  name="imageUrl"
                  placeholder="Or paste image URL..."
                  className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:outline-none sm:col-span-4"
                />
                <input
                  name="altText"
                  placeholder="Alt text (optional)"
                  className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:outline-none sm:col-span-2"
                />
                <Button type="submit" className="w-full sm:col-span-2">
                  <Plus className="h-4 w-4" />
                  Add Image
                </Button>
              </form>
            </CardContent>
          </Card>
      ) : null}

      {/* Technical Specifications */}
      {product?.id ? (
        <Card className="overflow-hidden rounded-3xl border-stone-200/80 shadow-xs">
          <CardHeader className="border-b border-stone-100 bg-[#F7F7EF]/80 px-6 py-4">
            <h3 className="text-sm font-bold text-[#183F20]">
              Technical Specifications ({(product.product_specifications || []).length})
            </h3>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            {(product.product_specifications || []).length > 0 ? (
              <div className="divide-y divide-stone-100 rounded-2xl border border-stone-200">
                {(product.product_specifications || []).map((spec) => (
                  <div
                    key={spec.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                  >
                    <div className="flex flex-wrap gap-2">
                      <span className="font-semibold text-[#183F20]">
                        {spec.spec_key}:
                      </span>
                      <span className="text-stone-700">
                        {spec.spec_value} {spec.unit || ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProductSpecAction(spec.id);
                        toast.success("Specification removed.");
                        router.refresh();
                      }}
                      className="cursor-pointer p-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500">No specifications added yet.</p>
            )}

            <form
              onSubmit={handleAddSpec}
              className="grid items-center gap-3 rounded-2xl border border-stone-200/80 bg-[#F9F9F4] p-4 sm:grid-cols-12"
            >
              <input
                value={specKey}
                onChange={(e) => setSpecKey(e.target.value)}
                placeholder="Spec Key (e.g. Moisture)"
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm sm:col-span-4"
                required
              />
              <input
                value={specValue}
                onChange={(e) => setSpecValue(e.target.value)}
                placeholder="Value (e.g. < 6.0%)"
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm sm:col-span-4"
                required
              />
              <input
                value={specUnit}
                onChange={(e) => setSpecUnit(e.target.value)}
                placeholder="Unit (optional)"
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm sm:col-span-2"
              />
              <Button type="submit" disabled={addingSpec} className="w-full sm:col-span-2">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
