"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { getEmailConfig, sendEmail } from "@/lib/email/mailer";
import {
  adminLowStockTemplate,
  orderConfirmationTemplate,
  orderDeliveryTemplate,
  orderShipmentTemplate,
  orderStatusUpdateTemplate,
} from "@/lib/email/templates";

export async function updateOrderStatusAction({
  orderId,
  status,
  paymentStatus,
  shipmentStatus,
  carrier,
  trackingNumber,
}) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data: updatedOrder, error: orderErr } = await supabase
    .from("orders")
    .update({ status, payment_status: paymentStatus })
    .eq("id", orderId)
    .select("id, order_number, customer_email")
    .single();

  if (orderErr) return actionError(orderErr);

  let sentOrderEmail = false;

  if (shipmentStatus || carrier || trackingNumber) {
    const { data: existingShipment } = await supabase
      .from("shipments")
      .select("id")
      .eq("order_id", orderId)
      .maybeSingle();

    const shipmentPayload = {
      status: shipmentStatus || "preparing",
      carrier: carrier || null,
      tracking_number: trackingNumber || null,
      ...(shipmentStatus === "dispatched" ? { shipped_at: new Date().toISOString() } : {}),
      ...(shipmentStatus === "delivered" ? { delivered_at: new Date().toISOString() } : {}),
    };

    if (existingShipment) {
      await supabase
        .from("shipments")
        .update(shipmentPayload)
        .eq("id", existingShipment.id);
    } else {
      await supabase
        .from("shipments")
        .insert({ order_id: orderId, ...shipmentPayload });
    }

    if (updatedOrder?.customer_email && shipmentStatus === "dispatched") {
      await sendEmail({
        to: updatedOrder.customer_email,
        ...orderShipmentTemplate({
          orderId: updatedOrder.id,
          orderNumber: updatedOrder.order_number,
          carrier,
          trackingNumber,
        }),
      });
      sentOrderEmail = true;
    } else if (updatedOrder?.customer_email && shipmentStatus === "delivered") {
      await sendEmail({
        to: updatedOrder.customer_email,
        ...orderDeliveryTemplate({
          orderId: updatedOrder.id,
          orderNumber: updatedOrder.order_number,
        }),
      });
      sentOrderEmail = true;
    }
  }

  if (!sentOrderEmail && updatedOrder?.customer_email && status) {
    const template =
      status === "delivered"
        ? orderDeliveryTemplate({
            orderId: updatedOrder.id,
            orderNumber: updatedOrder.order_number,
          })
        : orderStatusUpdateTemplate({
            orderId: updatedOrder.id,
            orderNumber: updatedOrder.order_number,
            status,
            paymentStatus,
          });

    await sendEmail({
      to: updatedOrder.customer_email,
      ...template,
    });
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/reports");
  return actionSuccess(null, "Order updated.");
}

export async function createManualOrderAction({
  customerName,
  customerEmail,
  customerPhone,
  orderChannel = "b2b",
  productName,
  quantity = 1,
  unit = "Metric Ton",
  totalAmount,
  currency = "INR",
  status = "confirmed",
  paymentStatus = "paid",
  addressLine = "",
}) {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const admin = createAdminClient();
  if (!admin) return actionError("Server admin client is not configured.");

  const cleanName = String(customerName || "").trim();
  const cleanProduct = String(productName || "").trim();
  const numericQty = Number(quantity || 1);
  const numericTotal = Number(totalAmount);

  if (!cleanName || !cleanProduct || Number.isNaN(numericTotal) || numericTotal < 0) {
    return actionError("Customer name, product, and valid total amount are required.");
  }

  const prefix = orderChannel === "b2c" ? "AVS" : "B2B";
  const orderNumber = `${prefix}-${Date.now().toString(36).toUpperCase()}`;
  const unitPrice = numericQty > 0 ? Number((numericTotal / numericQty).toFixed(2)) : numericTotal;
  const cleanEmail = String(customerEmail || "").trim().toLowerCase() || null;

  const { data: order, error: orderErr } = await admin
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_name: cleanName,
      customer_email: cleanEmail || "avshdhorganics@gmail.com",
      customer_phone: String(customerPhone || "").trim() || "N/A",
      shipping_address: {
        line1: String(addressLine || "").trim() || cleanName,
        country: "India",
      },
      order_channel: orderChannel === "b2c" ? "b2c" : "b2b",
      subtotal: numericTotal,
      total_amount: numericTotal,
      currency: currency || "INR",
      status: status || "confirmed",
      payment_status: paymentStatus || "paid",
      payment_method: orderChannel === "b2b" ? "bank_transfer" : "manual",
    })
    .select("*")
    .single();

  if (orderErr) return actionError(orderErr);

  await admin.from("order_items").insert({
    order_id: order.id,
    product_name: cleanProduct,
    quantity: numericQty > 0 ? numericQty : 1,
    unit: unit || "Metric Ton",
    unit_price: unitPrice,
    total_price: numericTotal,
  });

  if (paymentStatus === "paid") {
    await admin.from("payments").insert({
      order_id: order.id,
      provider: "manual",
      provider_payment_id: `MAN-${orderNumber}`,
      amount: numericTotal,
      currency: currency || "INR",
      status: "captured",
      paid_at: new Date().toISOString(),
    });
  }

  if (cleanEmail) {
    await sendEmail({
      to: cleanEmail,
      ...orderConfirmationTemplate({
        orderId: order.id,
        orderNumber: order.order_number,
        customerName: cleanName,
        totalAmount: numericTotal,
        currency: currency || "INR",
      }),
    });
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/reports");
  revalidatePath("/admin/transactions");
  return actionSuccess(order, `Order ${orderNumber} created.`);
}

export async function adjustInventoryAction({
  productId,
  variantId,
  movementType,
  quantity,
  unit,
  reorderLevel,
  warehouseLocation,
  note,
}) {
  const { user } = await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const numericQty = Number(quantity);
  if (!productId || Number.isNaN(numericQty)) {
    return actionError("Product and valid quantity are required.");
  }

  let invQuery = supabase
    .from("inventory")
    .select("*")
    .eq("product_id", productId);

  invQuery = variantId
    ? invQuery.eq("variant_id", variantId)
    : invQuery.is("variant_id", null);

  const { data: existing } = await invQuery.maybeSingle();

  let inventoryId = existing?.id;
  const currentAvail = Number(existing?.quantity_available || 0);
  const currentReserved = Number(existing?.quantity_reserved || 0);
  let nextAvail = currentAvail;
  let nextReserved = currentReserved;

  if (movementType === "purchase" || movementType === "in") {
    nextAvail = currentAvail + Math.abs(numericQty);
  } else if (movementType === "dispatch" || movementType === "out") {
    nextAvail = Math.max(0, currentAvail - Math.abs(numericQty));
  } else if (movementType === "reservation") {
    nextReserved = currentReserved + Math.abs(numericQty);
  } else if (movementType === "release") {
    nextReserved = Math.max(0, currentReserved - Math.abs(numericQty));
  } else {
    nextAvail = Math.max(0, numericQty);
  }

  if (existing) {
    const { error } = await supabase
      .from("inventory")
      .update({
        quantity_available: nextAvail,
        quantity_reserved: nextReserved,
        unit: unit || existing.unit,
        reorder_level: reorderLevel !== undefined && reorderLevel !== "" ? Number(reorderLevel) : existing.reorder_level,
        warehouse_location: warehouseLocation || existing.warehouse_location,
      })
      .eq("id", existing.id);
    if (error) return actionError(error);
  } else {
    const { data: inserted, error } = await supabase
      .from("inventory")
      .insert({
        product_id: productId,
        variant_id: variantId || null,
        quantity_available: nextAvail,
        quantity_reserved: nextReserved,
        unit: unit || "Kilogram",
        reorder_level: Number(reorderLevel) || 0,
        warehouse_location: warehouseLocation || null,
      })
      .select()
      .single();
    if (error) return actionError(error);
    inventoryId = inserted.id;
  }

  await supabase.from("inventory_movements").insert({
    inventory_id: inventoryId,
    movement_type: movementType,
    quantity_change:
      movementType === "dispatch" || movementType === "out"
        ? -Math.abs(numericQty)
        : numericQty,
    unit: unit || "Kilogram",
    reference_type: "admin_adjustment",
    note: note || null,
    created_by: user.id,
  });

  const effectiveReorder =
    reorderLevel !== undefined && reorderLevel !== ""
      ? Number(reorderLevel)
      : Number(existing?.reorder_level || 0);

  if (nextAvail <= effectiveReorder) {
    const { data: prod } = await supabase
      .from("products")
      .select("name")
      .eq("id", productId)
      .maybeSingle();
    const { adminEmail } = getEmailConfig();
    await sendEmail({
      to: adminEmail,
      ...adminLowStockTemplate({
        productName: prod?.name || productId,
        quantityAvailable: nextAvail,
        reorderLevel: effectiveReorder,
        unit: unit || existing?.unit || "Kilogram",
      }),
    });
  }

  revalidatePath("/admin/inventory");
  return actionSuccess(null, "Inventory updated.");
}

export async function upsertPageContentAction(payload) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("page_content")
    .upsert(
      {
        page_slug: payload.pageSlug,
        section_key: payload.sectionKey,
        title: payload.title || null,
        subtitle: payload.subtitle || null,
        body: payload.body || null,
        is_published: true,
      },
      { onConflict: "page_slug,section_key" }
    );

  if (error) return actionError(error);
  revalidatePath("/admin/content");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/quality");
  return actionSuccess(null, "Page content saved.");
}

export async function upsertTestimonialAction(payload) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase.from("testimonials").insert({
    author_name: payload.authorName,
    author_role: payload.authorRole || null,
    company_name: payload.companyName || null,
    country: payload.country || null,
    quote: payload.quote,
    rating: Number(payload.rating) || 5,
    is_published: Boolean(payload.isPublished),
  });

  if (error) return actionError(error);
  revalidatePath("/admin/content");
  revalidatePath("/");
  return actionSuccess(null, "Testimonial added.");
}

export async function deleteTestimonialAction(id) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) return actionError(error);
  revalidatePath("/admin/content");
  return actionSuccess(null, "Testimonial deleted.");
}

export async function upsertSiteSettingAction({ settingKey, settingValue, isPublic = true }) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("site_settings")
    .upsert(
      {
        setting_key: settingKey,
        setting_value: settingValue,
        is_public: isPublic,
      },
      { onConflict: "setting_key" }
    );

  if (error) return actionError(error);
  revalidatePath("/admin/content");
  revalidatePath("/admin/shipping");
  revalidatePath("/checkout");
  revalidatePath("/cart");
  revalidatePath("/contact");
  return actionSuccess(null, "Setting saved.");
}

export async function upsertSeoSettingAction(payload) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase.from("seo_settings").upsert(
    {
      page_path: payload.pagePath,
      page_title: payload.pageTitle || null,
      meta_description: payload.metaDescription || null,
      keywords: payload.keywords || null,
      canonical_url: payload.canonicalUrl || null,
      og_image_url: payload.ogImageUrl || null,
      robots_index: Boolean(payload.robotsIndex),
      robots_follow: Boolean(payload.robotsFollow),
    },
    { onConflict: "page_path" }
  );

  if (error) return actionError(error);
  revalidatePath("/admin/seo");
  return actionSuccess(null, "SEO settings saved.");
}
