"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAuth } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";

export async function updateProfileAction({ fullName, phone, country, companyName }) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const trimmedName = String(fullName || "").trim();
  const trimmedPhone = String(phone || "").trim();
  const trimmedCountry = String(country || "India").trim() || "India";
  const trimmedCompany = String(companyName || "").trim();

  if (trimmedPhone) {
    const admin = createAdminClient() || supabase;
    const { data: existingPhone } = await admin
      .from("profiles")
      .select("id")
      .eq("phone", trimmedPhone)
      .neq("id", user.id)
      .limit(1)
      .maybeSingle();

    if (existingPhone) {
      return actionError("This mobile number is already linked to another account.");
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: trimmedName || null,
      phone: trimmedPhone || null,
      country: trimmedCountry,
      company_name: trimmedCompany || null,
    })
    .eq("id", user.id);

  if (error) return actionError(error);

  await supabase.auth.updateUser({
    data: {
      full_name: trimmedName || undefined,
      phone: trimmedPhone || undefined,
    },
  });

  revalidatePath("/account");
  revalidatePath("/", "layout");
  return actionSuccess(null, "Profile updated.");
}

async function ensureProfileExists(supabase, user) {
  const client = createAdminClient() || supabase;
  const { error } = await client.from("profiles").upsert(
    {
      id: user.id,
      email: user.email || null,
      full_name:
        user.user_metadata?.full_name ||
        user.user_metadata?.contact_name ||
        "",
      country: "India",
    },
    { onConflict: "id", ignoreDuplicates: true }
  );
  return error;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function toggleWishlistAction(productIdOrSlug) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  await ensureProfileExists(supabase, user);

  let resolvedProductId = productIdOrSlug;
  if (!UUID_RE.test(String(productIdOrSlug || ""))) {
    const slug = String(productIdOrSlug || "").trim();
    const { data: prod, error: lookupError } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (lookupError) {
      return actionError(lookupError);
    }

    if (prod?.id) {
      resolvedProductId = prod.id;
    } else {
      const catalogItem = AVSHDH_PRODUCT_RANGE.find((p) => p.slug === slug);
      const admin = createAdminClient();
      if (catalogItem && admin) {
        const { data: inserted, error: insertErr } = await admin
          .from("products")
          .upsert(
            {
              name: catalogItem.name,
              slug: catalogItem.slug,
              short_description: `${catalogItem.grade} · ${catalogItem.convertedForm}`,
              is_published: true,
              is_b2c_enabled: true,
              is_b2b_enabled: true,
            },
            { onConflict: "slug" }
          )
          .select("id")
          .single();

        if (insertErr || !inserted?.id) {
          return actionError(
            insertErr || "Could not save product to database for wishlist."
          );
        }
        resolvedProductId = inserted.id;
      } else {
        return actionError(
          "Product not found in database yet. Please run 20261230120000_seed_product_catalog.sql in Supabase SQL Editor."
        );
      }
    }
  }

  const { data: existing } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", resolvedProductId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("wishlists")
      .delete()
      .eq("id", existing.id);
    if (error) return actionError(error);
    revalidatePath("/account/wishlist");
    return actionSuccess({ wishlisted: false }, "Removed from wishlist.");
  }

  const { error } = await supabase
    .from("wishlists")
    .insert({ user_id: user.id, product_id: resolvedProductId });

  if (error) return actionError(error);
  revalidatePath("/account/wishlist");
  return actionSuccess({ wishlisted: true }, "Added to wishlist.");
}

export async function submitReviewAction({ productId, rating, title, comment }) {
  const { user, profile } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const numericRating = Number(rating);
  if (!productId || numericRating < 1 || numericRating > 5) {
    return actionError("Please provide a rating between 1 and 5.");
  }

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      product_id: productId,
      user_id: user.id,
      author_name: profile?.full_name || user.email?.split("@")[0] || "Customer",
      rating: numericRating,
      title: String(title || "").trim() || null,
      comment: String(comment || "").trim() || null,
      is_approved: true,
    })
    .select()
    .single();

  if (error) return actionError(error);
  revalidatePath("/products");
  revalidatePath("/shop");
  return actionSuccess(data, "Review submitted.");
}

export async function saveAddressAction(payload) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  await ensureProfileExists(supabase, user);

  const baseRow = {
    user_id: user.id,
    full_name: String(payload.fullName || "").trim(),
    phone: String(payload.phone || "").trim(),
    address_line1: String(payload.addressLine1 || "").trim(),
    address_line2: String(payload.addressLine2 || "").trim() || null,
    city: String(payload.city || "").trim(),
    state: String(payload.state || "").trim(),
    postal_code: String(payload.postalCode || "").trim(),
    country: String(payload.country || "India").trim(),
    is_default: Boolean(payload.isDefault),
  };

  const label = String(payload.label || "Home").trim() || "Home";

  let { data, error } = await supabase
    .from("customer_addresses")
    .insert({ ...baseRow, label })
    .select()
    .single();

  if (error && (error.code === "42703" || String(error.message || "").includes("label"))) {
    ({ data, error } = await supabase
      .from("customer_addresses")
      .insert(baseRow)
      .select()
      .single());
  }

  if (error) return actionError(error);
  revalidatePath("/account");
  revalidatePath("/checkout");
  return actionSuccess(data, "Shipping address saved.");
}

export async function deleteAddressAction(addressId) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("customer_addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) return actionError(error);
  revalidatePath("/account");
  revalidatePath("/checkout");
  return actionSuccess(null, "Address deleted.");
}

export async function confirmDeliveryAction(orderId) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data: order } = await supabase
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) return actionError("Order not found.");

  const db = createAdminClient() || supabase;

  const { error: orderErr } = await db
    .from("orders")
    .update({ status: "delivered" })
    .eq("id", orderId)
    .eq("user_id", user.id);

  if (orderErr) return actionError(orderErr);

  const { error: shipErr } = await db
    .from("shipments")
    .update({
      status: "delivered",
      delivered_at: new Date().toISOString(),
      delivery_confirmed_by_customer: true,
    })
    .eq("order_id", orderId);

  if (shipErr) return actionError(shipErr);

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/account/orders");
  revalidatePath("/admin/orders");
  return actionSuccess(null, "Delivery confirmed. Thank you!");
}
