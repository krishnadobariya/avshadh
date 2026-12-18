"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";

export async function toggleWishlistAction(productId) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data: existing } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", productId)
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
    .insert({ user_id: user.id, product_id: productId });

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

export async function updateProfileAction({ fullName, phone, country }) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: String(fullName || "").trim(),
      phone: String(phone || "").trim(),
      country: String(country || "India").trim(),
    })
    .eq("id", user.id);

  if (error) return actionError(error);
  revalidatePath("/account");
  return actionSuccess(null, "Profile updated.");
}

export async function saveAddressAction(payload) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data, error } = await supabase
    .from("customer_addresses")
    .insert({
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
    })
    .select()
    .single();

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

  await supabase
    .from("orders")
    .update({ status: "delivered" })
    .eq("id", orderId)
    .eq("user_id", user.id);

  await supabase
    .from("shipments")
    .update({
      status: "delivered",
      delivered_at: new Date().toISOString(),
      delivery_confirmed_by_customer: true,
    })
    .eq("order_id", orderId);

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/account/orders");
  return actionSuccess(null, "Delivery confirmed. Thank you!");
}
