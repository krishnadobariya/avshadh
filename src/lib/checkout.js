import { createAdminClient } from "@/lib/supabase/admin";
import { AppError } from "@/lib/errors";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";
import {
  calculateShippingAmount,
  getShippingConfig,
} from "@/services/shipping.service";
import { getEmailConfig, sendEmail } from "@/lib/email/mailer";
import {
  adminNewRetailOrderTemplate,
  orderConfirmationTemplate,
  paymentConfirmationTemplate,
} from "@/lib/email/templates";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseCartItemKey(rawId) {
  const str = String(rawId || "");
  if (str.includes(":")) {
    const parts = str.split(":");
    return {
      productId: parts[0],
      variantId: parts[1] || null,
    };
  }
  return {
    productId: str,
    variantId: null,
  };
}

/**
 * Recalculate prices, validate inventory, and apply coupons strictly on the server.
 */
export async function computeServerOrderTotals({
  items = [],
  couponCode = "",
  country = "India",
}) {
  const admin = createAdminClient();
  if (!admin) {
    throw new AppError("Server checkout configuration is missing.", {
      code: "ADMIN_NOT_CONFIGURED",
      status: 503,
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError("Your cart is empty.", { code: "EMPTY_CART", status: 400 });
  }

  const resolvedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new AppError("Invalid item quantity.", { code: "INVALID_QTY", status: 400 });
    }

    const { productId, variantId } = parseCartItemKey(item.id);
    const lookupSlug = item.slug || (!UUID_RE.test(productId) ? productId : null);
    let product = null;

    if (UUID_RE.test(productId)) {
      const { data } = await admin
        .from("products")
        .select("id, name, slug, is_published, is_b2c_enabled")
        .eq("id", productId)
        .maybeSingle();
      product = data;
    } else if (lookupSlug) {
      const { data } = await admin
        .from("products")
        .select("id, name, slug, is_published, is_b2c_enabled")
        .eq("slug", lookupSlug)
        .maybeSingle();
      product = data;
    }

    if (!product && lookupSlug) {
      const catalogItem = AVSHDH_PRODUCT_RANGE.find((p) => p.slug === lookupSlug);
      if (catalogItem) {
        const { data: inserted, error: upsertError } = await admin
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
          .select("id, name, slug, is_published, is_b2c_enabled")
          .single();

        if (upsertError) {
          throw new AppError(
            `Unable to prepare product ${catalogItem.name}: ${upsertError.message}`,
            { code: "PRODUCT_SYNC_FAILED", status: 500 }
          );
        }

        if (inserted) {
          product = inserted;
          const opt = catalogItem.retailOptions?.[0];
          if (opt) {
            await admin.from("product_variants").insert({
              product_id: inserted.id,
              label: opt.label,
              pack_size: 250,
              unit: "Gram",
              b2c_price: opt.price,
              currency: "INR",
              is_active: true,
              sort_order: 1,
            });
          }
        }
      }
    }

    if (!product) {
      throw new AppError(
        `Product (${lookupSlug || productId}) was not found. Please remove it from cart and re-add.`,
        {
          code: "PRODUCT_UNAVAILABLE",
          status: 400,
        }
      );
    }

    if (!product.is_published) {
      throw new AppError(
        `${product.name} is currently unpublished. Publish it in Admin → Products to allow checkout.`,
        {
          code: "PRODUCT_UNAVAILABLE",
          status: 400,
        }
      );
    }

    if (!product.is_b2c_enabled) {
      throw new AppError(
        `${product.name} is not enabled for B2C Retail checkout. Enable Retail (B2C) in Admin → Products.`,
        {
          code: "PRODUCT_UNAVAILABLE",
          status: 400,
        }
      );
    }

    let variant = null;
    if (variantId && UUID_RE.test(variantId)) {
      const { data: v } = await admin
        .from("product_variants")
        .select("*")
        .eq("id", variantId)
        .eq("product_id", product.id)
        .eq("is_active", true)
        .maybeSingle();
      variant = v;
    } else if (item.unit) {
      const { data: v } = await admin
        .from("product_variants")
        .select("*")
        .eq("product_id", product.id)
        .eq("label", item.unit)
        .eq("is_active", true)
        .maybeSingle();
      variant = v;
    }

    if (!variant) {
      const { data: v } = await admin
        .from("product_variants")
        .select("*")
        .eq("product_id", product.id)
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(1)
        .maybeSingle();
      variant = v;
    }

    if (!variant) {
      throw new AppError(`No active retail variant found for ${product.name}.`, {
        code: "VARIANT_UNAVAILABLE",
        status: 400,
      });
    }

    // Inventory validation (if inventory record is tracked for this product/variant)
    let invQuery = admin
      .from("inventory")
      .select("*")
      .eq("product_id", product.id);

    invQuery = variant.id
      ? invQuery.eq("variant_id", variant.id)
      : invQuery.is("variant_id", null);

    const { data: inv } = await invQuery.maybeSingle();
    if (inv) {
      const available = Number(inv.quantity_available) - Number(inv.quantity_reserved);
      if (available < qty) {
        throw new AppError(
          `Insufficient stock for ${product.name} (${variant.label}). Available: ${Math.max(0, available)}.`,
          { code: "OUT_OF_STOCK", status: 400 }
        );
      }
    }

    const unitPrice = Number(variant.b2c_price);
    const totalPrice = Number((unitPrice * qty).toFixed(2));
    subtotal += totalPrice;

    resolvedItems.push({
      productId: product.id,
      variantId: variant.id,
      inventoryId: inv?.id || null,
      inventoryAvailable: inv ? Number(inv.quantity_available) : null,
      productName: product.name,
      variantLabel: variant.label,
      quantity: qty,
      unit: variant.unit || "Pack",
      unitPrice,
      totalPrice,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  let discountAmount = 0;
  let appliedCoupon = null;

  const trimmedCode = String(couponCode || "").trim().toUpperCase();
  if (trimmedCode) {
    const { data: coupon } = await admin
      .from("coupons")
      .select("*")
      .eq("code", trimmedCode)
      .eq("is_active", true)
      .maybeSingle();

    if (!coupon) {
      throw new AppError("Invalid or inactive coupon code.", {
        code: "INVALID_COUPON",
        status: 400,
      });
    }

    const now = new Date();
    if (coupon.starts_at && new Date(coupon.starts_at) > now) {
      throw new AppError("This coupon is not active yet.", { status: 400 });
    }
    if (coupon.expires_at && new Date(coupon.expires_at) < now) {
      throw new AppError("This coupon has expired.", { status: 400 });
    }
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
      throw new AppError("This coupon has reached its usage limit.", { status: 400 });
    }
    if (subtotal < Number(coupon.min_order_amount || 0)) {
      throw new AppError(
        `Minimum order amount of ₹${coupon.min_order_amount} required for this coupon.`,
        { status: 400 }
      );
    }

    discountAmount =
      coupon.discount_type === "percentage"
        ? Number(((subtotal * Number(coupon.discount_value)) / 100).toFixed(2))
        : Number(Math.min(subtotal, Number(coupon.discount_value)).toFixed(2));
    appliedCoupon = coupon;
  }

  const isDomestic = String(country || "India").trim().toLowerCase() === "india";
  if (!isDomestic) {
    throw new AppError(
      "International freight rates are quoted separately. Please submit an international shipping enquiry on our Wholesale & Export page.",
      { code: "INTERNATIONAL_SHIPPING_ENQUIRY_REQUIRED", status: 400 }
    );
  }

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingConfig = await getShippingConfig();
  const shippingAmount = calculateShippingAmount(afterDiscount, shippingConfig);
  const totalAmount = Number((afterDiscount + shippingAmount).toFixed(2));

  return {
    resolvedItems,
    subtotal,
    discountAmount,
    shippingAmount,
    totalAmount,
    currency: "INR",
    appliedCoupon,
  };
}

function generateOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AVS-${stamp}-${rand}`;
}

/**
 * Idempotently create the order, order items, payment, shipment, and deduct inventory.
 */
export async function finalizeVerifiedOrder({
  user,
  shippingAddress,
  totals,
  idempotencyKey,
  paymentInfo,
}) {
  const admin = createAdminClient();
  if (!admin) {
    throw new AppError("Server checkout configuration is missing.", { status: 503 });
  }

  if (idempotencyKey) {
    const { data: existingOrder } = await admin
      .from("orders")
      .select("id, order_number")
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      return existingOrder;
    }
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      order_number: generateOrderNumber(),
      user_id: user?.id || null,
      customer_name: shippingAddress.fullName,
      customer_email: user?.email || shippingAddress?.email || "",
      customer_phone: shippingAddress.phone,
      shipping_address: shippingAddress,
      order_channel: "b2c",
      coupon_id: totals.appliedCoupon?.id || null,
      subtotal: totals.subtotal,
      discount_amount: totals.discountAmount,
      shipping_amount: totals.shippingAmount || 0,
      total_amount: totals.totalAmount,
      currency: totals.currency,
      status: paymentInfo.status === "captured" ? "confirmed" : "pending",
      payment_status: paymentInfo.status === "captured" ? "paid" : "pending",
      payment_method: paymentInfo.provider,
      idempotency_key: idempotencyKey || null,
    })
    .select("id, order_number")
    .single();

  if (orderError) {
    throw new AppError(orderError.message || "Failed to create order.", { status: 500 });
  }

  await admin.from("order_items").insert(
    totals.resolvedItems.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      variant_id: item.variantId,
      product_name: item.productName,
      variant_label: item.variantLabel,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unitPrice,
      total_price: item.totalPrice,
    }))
  );

  await admin.from("payments").insert({
    order_id: order.id,
    user_id: user.id,
    provider: paymentInfo.provider,
    provider_order_id: paymentInfo.providerOrderId || null,
    provider_payment_id: paymentInfo.providerPaymentId || null,
    provider_signature: paymentInfo.providerSignature || null,
    amount: totals.totalAmount,
    currency: totals.currency,
    status: paymentInfo.status,
    paid_at: paymentInfo.status === "captured" ? new Date().toISOString() : null,
  });

  await admin.from("shipments").insert({
    order_id: order.id,
    status: "preparing",
  });

  // Atomically deduct tracked inventory via row-locked RPC to prevent overselling
  for (const item of totals.resolvedItems) {
    const { error: rpcError } = await admin.rpc("deduct_inventory_atomic", {
      p_product_id: item.productId,
      p_variant_id: item.variantId,
      p_qty: item.quantity,
      p_order_id: order.id,
      p_order_number: order.order_number,
    });

    if (rpcError) {
      throw new AppError(rpcError.message || "Insufficient stock during checkout.", {
        code: "OUT_OF_STOCK",
        status: 400,
      });
    }
  }

  if (totals.appliedCoupon) {
    await admin
      .from("coupons")
      .update({ used_count: (totals.appliedCoupon.used_count || 0) + 1 })
      .eq("id", totals.appliedCoupon.id);
  }

  const { adminEmail } = getEmailConfig();
  const recipientEmail = user?.email || shippingAddress?.email || "";
  const emailTasks = [
    sendEmail({
      to: adminEmail,
      ...(recipientEmail ? { replyTo: recipientEmail } : {}),
      ...adminNewRetailOrderTemplate({
        orderNumber: order.order_number,
        customerName: shippingAddress.fullName,
        customerEmail: recipientEmail,
        totalAmount: totals.totalAmount,
        currency: totals.currency,
        channel: "Retail",
      }),
    }),
  ];

  if (recipientEmail) {
    emailTasks.push(
      sendEmail({
        to: recipientEmail,
        ...orderConfirmationTemplate({
          orderId: order.id,
          orderNumber: order.order_number,
          customerName: shippingAddress.fullName,
          totalAmount: totals.totalAmount,
          currency: totals.currency,
        }),
      })
    );

    if (paymentInfo.status === "captured") {
      emailTasks.push(
        sendEmail({
          to: recipientEmail,
          ...paymentConfirmationTemplate({
            orderNumber: order.order_number,
            paymentId: paymentInfo.providerPaymentId,
            amount: totals.totalAmount,
            currency: totals.currency,
          }),
        })
      );
    }
  }

  await Promise.allSettled(emailTasks);

  return order;
}
