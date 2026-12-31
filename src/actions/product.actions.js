"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { toSlug } from "@/utils/format";
import { validateUploadedFile } from "@/lib/upload";

function revalidateProductPaths(slug) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  if (slug) {
    revalidatePath(`/products/${slug}`);
    revalidatePath(`/shop/${slug}`);
  }
}

export async function createCategoryAction({ name, description }) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const trimmed = String(name || "").trim();
  if (trimmed.length < 2) {
    return actionError("Category name must be at least 2 characters.");
  }

  const slug = toSlug(trimmed);
  const { data, error } = await supabase
    .from("categories")
    .insert({
      name: trimmed,
      slug,
      description: String(description || "").trim() || null,
      is_active: true,
    })
    .select()
    .single();

  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(data, "Category created.");
}

export async function upsertProductAction(payload) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const name = String(payload.name || "").trim();
  if (name.length < 2) {
    return actionError("Product name is required.");
  }

  const slug = toSlug(payload.slug || name);
  const record = {
    category_id: payload.category_id || null,
    name,
    slug,
    sku: String(payload.sku || "").trim() || null,
    short_description: String(payload.short_description || "").trim() || null,
    description: String(payload.description || "").trim() || null,
    applications: String(payload.applications || "").trim() || null,
    packaging_details: String(payload.packaging_details || "").trim() || null,
    origin_country: String(payload.origin_country || "India").trim(),
    b2b_min_order_qty: Number(payload.b2b_min_order_qty) || 1,
    b2b_min_order_unit: payload.b2b_min_order_unit || "Metric Ton",
    is_b2c_enabled: Boolean(payload.is_b2c_enabled),
    is_b2b_enabled: Boolean(payload.is_b2b_enabled),
    is_published: Boolean(payload.is_published),
    is_featured: Boolean(payload.is_featured),
    meta_title: String(payload.meta_title || "").trim() || null,
    meta_description: String(payload.meta_description || "").trim() || null,
  };

  let result;
  if (payload.id) {
    result = await supabase
      .from("products")
      .update(record)
      .eq("id", payload.id)
      .select()
      .single();
  } else {
    result = await supabase
      .from("products")
      .insert(record)
      .select()
      .single();
  }

  if (result.error) return actionError(result.error);

  if (payload.detail_sections && typeof payload.detail_sections === "object") {
    const admin = createAdminClient() || supabase;
    const { error: detailsErr } = await admin.from("site_settings").upsert(
      {
        setting_key: `product_details:${result.data.id}`,
        setting_value: payload.detail_sections,
        is_public: true,
      },
      { onConflict: "setting_key" }
    );
    if (detailsErr) return actionError(detailsErr);
  }

  revalidateProductPaths(result.data.slug);
  return actionSuccess(
    result.data,
    payload.id ? "Product updated." : "Product created."
  );
}

export async function toggleProductPublishAction(id, isPublished) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data, error } = await supabase
    .from("products")
    .update({ is_published: Boolean(isPublished) })
    .eq("id", id)
    .select("id, slug, is_published")
    .single();

  if (error) return actionError(error);
  revalidateProductPaths(data.slug);
  return actionSuccess(
    data,
    data.is_published ? "Product published." : "Product unpublished."
  );
}

export async function deleteProductAction(id) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(null, "Product deleted.");
}

export async function addProductImageAction(formData) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const productId = String(formData.get("productId") || "");
  const altText = String(formData.get("altText") || "").trim();
  const isPrimary = formData.get("isPrimary") === "true";
  const file = formData.get("file");
  let imageUrl = String(formData.get("imageUrl") || "").trim();

  if (!productId) return actionError("Product ID is required.");

  if (file && typeof file === "object" && file.size > 0) {
    const check = validateUploadedFile(file, "image");
    if (!check.ok) return actionError(check.error);
    const path = `${productId}/${Date.now()}.${check.ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: true });

    if (uploadError) return actionError(uploadError);

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(path);
    imageUrl = publicUrlData.publicUrl;
  }

  if (!imageUrl) return actionError("Provide an image file or URL.");

  const { data, error } = await supabase
    .from("product_images")
    .insert({
      product_id: productId,
      image_url: imageUrl,
      alt_text: altText || null,
      is_primary: isPrimary,
    })
    .select()
    .single();

  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(data, "Product image added.");
}

export async function deleteProductImageAction(imageId) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId);
  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(null, "Image removed.");
}

export async function addProductVariantAction(payload) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data, error } = await supabase
    .from("product_variants")
    .insert({
      product_id: payload.productId,
      label: String(payload.label || "").trim(),
      sku: String(payload.sku || "").trim() || null,
      pack_size: Number(payload.packSize) || 1,
      unit: payload.unit || "Gram",
      b2c_price: Number(payload.price) || 0,
      currency: payload.currency || "INR",
      is_active: true,
    })
    .select()
    .single();

  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(data, "Variant added.");
}

export async function deleteProductVariantAction(variantId) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", variantId);
  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(null, "Variant removed.");
}

export async function addProductSpecAction(payload) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data, error } = await supabase
    .from("product_specifications")
    .insert({
      product_id: payload.productId,
      spec_key: String(payload.specKey || "").trim(),
      spec_value: String(payload.specValue || "").trim(),
      unit: String(payload.unit || "").trim() || null,
    })
    .select()
    .single();

  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(data, "Specification added.");
}

export async function deleteProductSpecAction(specId) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("product_specifications")
    .delete()
    .eq("id", specId);
  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(null, "Specification removed.");
}

export async function addProductDocumentAction(formData) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const productId = String(formData.get("productId") || "");
  const title = String(formData.get("title") || "").trim();
  const docType = String(formData.get("documentType") || "spec_sheet");
  const file = formData.get("file");

  if (!productId || !title) {
    return actionError("Product ID and document title are required.");
  }
  const check = validateUploadedFile(file, "pdf");
  if (!check.ok) {
    return actionError(check.error);
  }

  const path = `${productId}/${Date.now()}.${check.ext}`;
  const { error: uploadError } = await supabase.storage
    .from("product-documents")
    .upload(path, file, { upsert: true });

  if (uploadError) return actionError(uploadError);

  const { data: publicUrlData } = supabase.storage
    .from("product-documents")
    .getPublicUrl(path);

  const { data, error } = await supabase
    .from("documents")
    .insert({
      product_id: productId,
      title,
      slug: `${toSlug(title)}-${Date.now()}`,
      document_type: docType,
      file_url: publicUrlData.publicUrl,
      is_public: true,
    })
    .select()
    .single();

  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(data, "Specification PDF uploaded.");
}

export async function deleteProductDocumentAction(docId) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase.from("documents").delete().eq("id", docId);
  if (error) return actionError(error);
  revalidateProductPaths();
  return actionSuccess(null, "Document removed.");
}
