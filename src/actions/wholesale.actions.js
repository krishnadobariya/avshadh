"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAuth, requireRole, USER_ROLES } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { getEmailConfig, sendEmail } from "@/lib/email/mailer";
import {
  adminNewRetailOrderTemplate,
  adminNewWholesaleEnquiryTemplate,
  b2bEnquiryReceivedTemplate,
  orderConfirmationTemplate,
  quotationAcceptedTemplate,
  quotationGeneratedTemplate,
  quotationMessageTemplate,
  quotationRejectedTemplate,
} from "@/lib/email/templates";

export async function notifyEnquirySubmitted(enquiry) {
  const { adminEmail } = getEmailConfig();
  const buyerTpl = b2bEnquiryReceivedTemplate({
    contactName: enquiry.contact_name,
    companyName: enquiry.company_name,
    productInterest: enquiry.product_interest,
    quantity: enquiry.quantity,
    unit: enquiry.unit,
  });
  const adminTpl = adminNewWholesaleEnquiryTemplate({
    companyName: enquiry.company_name,
    contactName: enquiry.contact_name,
    email: enquiry.email,
    productInterest: enquiry.product_interest,
    quantity: enquiry.quantity,
    unit: enquiry.unit,
    country: enquiry.country,
  });

  await Promise.allSettled([
    sendEmail({ to: enquiry.email, ...buyerTpl }),
    sendEmail({ to: adminEmail, ...adminTpl }),
  ]);
}

/**
 * Admin: Create a negotiated quotation for a buyer enquiry.
 */
export async function createQuotationAction(payload) {
  const { user } = await requireRole([USER_ROLES.ADMIN], "/login");
  const admin = createAdminClient();
  if (!admin) return actionError("Server admin client is not configured.");

  const quantity = Number(payload.quantity);
  const unitPrice = Number(payload.unitPrice);
  if (!quantity || quantity <= 0 || unitPrice < 0) {
    return actionError("Valid quantity and unit price are required.");
  }

  const totalAmount = Number((quantity * unitPrice).toFixed(2));
  const quotationNumber = `QT-${Date.now().toString(36).toUpperCase()}`;

  const { data: enquiry } = await admin
    .from("enquiries")
    .select("*")
    .eq("id", payload.enquiryId)
    .maybeSingle();

  if (!enquiry) return actionError("Enquiry not found.");

  const { data: quotation, error } = await admin
    .from("quotations")
    .insert({
      quotation_number: quotationNumber,
      enquiry_id: enquiry.id,
      user_id: enquiry.user_id,
      buyer_company: enquiry.company_name,
      buyer_email: enquiry.email,
      currency: payload.currency || "USD",
      incoterm: payload.incoterm || enquiry.incoterm || "FOB",
      valid_until: payload.validUntil || null,
      subtotal: totalAmount,
      total_amount: totalAmount,
      status: "sent",
      notes: String(payload.notes || "").trim() || null,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) return actionError(error);

  await admin.from("quotation_items").insert({
    quotation_id: quotation.id,
    description: payload.description || enquiry.product_interest,
    quantity,
    unit: payload.unit || enquiry.unit || "Metric Ton",
    unit_price: unitPrice,
    total_price: totalAmount,
  });

  await admin
    .from("enquiries")
    .update({ status: "quoted" })
    .eq("id", enquiry.id);

  const quoteTpl = quotationGeneratedTemplate({
    quotationNumber,
    companyName: enquiry.company_name,
    totalAmount,
    currency: payload.currency || "USD",
    productDescription: payload.description || enquiry.product_interest,
    quantity,
    unit: payload.unit || enquiry.unit || "Metric Ton",
    incoterm: payload.incoterm || enquiry.incoterm || "FOB",
    validUntil: payload.validUntil || null,
  });
  await sendEmail({ to: enquiry.email, ...quoteTpl });

  revalidatePath(`/admin/enquiries/${enquiry.id}`);
  revalidatePath("/admin/enquiries");
  const { adminEmail } = getEmailConfig();
  const targetEmail = isAdmin ? quotation.buyer_email : adminEmail;
  if (targetEmail) {
    await sendEmail({
      to: targetEmail,
      ...(!isAdmin && quotation.buyer_email ? { replyTo: quotation.buyer_email } : {}),
      ...quotationMessageTemplate({
        quotationNumber: quotation.quotation_number,
        senderName,
        senderRole,
        message: cleanMessage,
        isForAdmin: !isAdmin,
      }),
    });
  }

  revalidatePath("/wholesale/quotations");
  return actionSuccess(quotation, `Quotation ${quotationNumber} sent to buyer.`);
}

/**
 * Buyer: Accept, reject, or add negotiation notes to their quotation.
 */
export async function respondToQuotationAction({ quotationId, status, buyerNotes }) {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  if (!["accepted", "rejected", "sent"].includes(status)) {
    return actionError("Invalid quotation response status.");
  }

  const { data, error } = await supabase
    .from("quotations")
    .update({
      status,
      buyer_notes: String(buyerNotes || "").trim() || null,
    })
    .eq("id", quotationId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) return actionError(error);

  const { adminEmail } = getEmailConfig();
  if (status === "accepted") {
    const acceptedTpl = quotationAcceptedTemplate({
      quotationNumber: data.quotation_number,
      companyName: data.buyer_company,
      totalAmount: data.total_amount,
      currency: data.currency,
      buyerNotes: data.buyer_notes,
    });
    await sendEmail({ to: adminEmail, replyTo: data.buyer_email, ...acceptedTpl });
  } else if (status === "rejected") {
    const rejectedTpl = quotationRejectedTemplate({
      quotationNumber: data.quotation_number,
      companyName: data.buyer_company,
      buyerNotes: data.buyer_notes,
    });
    await sendEmail({ to: adminEmail, replyTo: data.buyer_email, ...rejectedTpl });
  } else if (status === "sent" && buyerNotes) {
    const msgTpl = quotationMessageTemplate({
      quotationNumber: data.quotation_number,
      senderName: data.buyer_company || user.email,
      senderRole: "buyer",
      message: buyerNotes,
      isForAdmin: true,
    });
    await sendEmail({ to: adminEmail, replyTo: data.buyer_email, ...msgTpl });
  }

  revalidatePath("/wholesale/quotations");
  revalidatePath("/admin/enquiries");
  return actionSuccess(data, `Quotation marked as ${status}.`);
}

/**
 * Convert an accepted quotation into a B2B bulk order.
 */
export async function convertQuotationToOrderAction(quotationId) {
  const { user, profile } = await requireAuth("/login");
  const admin = createAdminClient();
  if (!admin) return actionError("Server admin client is not configured.");

  const { data: quotation } = await admin
    .from("quotations")
    .select("*, quotation_items ( * )")
    .eq("id", quotationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!quotation) return actionError("Quotation not found.");
  if (quotation.status !== "accepted") {
    return actionError("Only accepted quotations can be converted into orders.");
  }
  if (quotation.converted_order_id) {
    return actionSuccess(
      { orderId: quotation.converted_order_id },
      "Quotation already converted to an order."
    );
  }

  const orderNumber = `B2B-${Date.now().toString(36).toUpperCase()}`;
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: user.id,
      customer_name: profile?.full_name || quotation.buyer_company,
      customer_email: quotation.buyer_email,
      customer_phone: profile?.phone || "N/A",
      shipping_address: {
        line1: quotation.buyer_company,
        country: profile?.country || "India",
      },
      order_channel: "b2b",
      subtotal: quotation.subtotal,
      total_amount: quotation.total_amount,
      currency: quotation.currency,
      status: "confirmed",
      payment_status: "pending",
      payment_method: "bank_transfer",
    })
    .select()
    .single();

  if (orderError) return actionError(orderError);

  if (quotation.quotation_items?.length) {
    await admin.from("order_items").insert(
      quotation.quotation_items.map((item) => ({
        order_id: order.id,
        product_id: item.product_id || null,
        product_name: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unit_price: item.unit_price,
        total_price: item.total_price,
      }))
    );
  }

  await admin
    .from("quotations")
    .update({ converted_order_id: order.id })
    .eq("id", quotation.id);

  const { adminEmail } = getEmailConfig();
  await Promise.allSettled([
    sendEmail({
      to: quotation.buyer_email,
      ...orderConfirmationTemplate({
        orderId: order.id,
        orderNumber: order.order_number,
        customerName: profile?.full_name || quotation.buyer_company,
        totalAmount: quotation.total_amount,
        currency: quotation.currency,
      }),
    }),
    sendEmail({
      to: adminEmail,
      ...adminNewRetailOrderTemplate({
        orderNumber: order.order_number,
        customerName: quotation.buyer_company,
        customerEmail: quotation.buyer_email,
        totalAmount: quotation.total_amount,
        currency: quotation.currency,
        channel: "B2B Wholesale",
      }),
    }),
  ]);

  revalidatePath("/wholesale/quotations");
  revalidatePath("/account/orders");
  revalidatePath("/admin/orders");
  return actionSuccess(
    { orderId: order.id, orderNumber },
    `Bulk Order ${orderNumber} created.`
  );
}

export async function sendQuotationMessageAction({ quotationId, message }) {
  const { user, profile } = await requireAuth("/login");
  const admin = createAdminClient();
  if (!admin) return actionError("Server admin client is not configured.");

  const cleanMessage = String(message || "").trim();
  if (!cleanMessage) {
    return actionError("Please enter a message.");
  }

  const { data: quotation } = await admin
    .from("quotations")
    .select("id, quotation_number, enquiry_id, user_id, buyer_email, buyer_company")
    .eq("id", quotationId)
    .maybeSingle();

  if (!quotation) {
    return actionError("Quotation not found.");
  }

  const isAdmin = profile?.role === USER_ROLES.ADMIN;
  const isOwner =
    quotation.user_id === user.id ||
    (quotation.buyer_email &&
      user.email &&
      quotation.buyer_email.toLowerCase() === user.email.toLowerCase());

  if (!isAdmin && !isOwner) {
    return actionError("You do not have permission to message on this quote.");
  }

  const senderRole = isAdmin ? "admin" : "buyer";
  const senderName = isAdmin
    ? "AVSHDH Organics"
    : profile?.full_name ||
      quotation.buyer_company ||
      user.email?.split("@")[0] ||
      "Buyer";

  const { data, error } = await admin
    .from("quotation_messages")
    .insert({
      quotation_id: quotation.id,
      sender_role: senderRole,
      sender_name: senderName,
      message: cleanMessage,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      return actionError(
        "Quotation chat table not found. Please run migration 20261230180000_quotation_messages.sql in Supabase."
      );
    }
    return actionError(error.message);
  }

  const { adminEmail } = getEmailConfig();
  const targetEmail = isAdmin ? quotation.buyer_email : adminEmail;
  if (targetEmail) {
    await sendEmail({
      to: targetEmail,
      ...(!isAdmin && quotation.buyer_email ? { replyTo: quotation.buyer_email } : {}),
      ...quotationMessageTemplate({
        quotationNumber: quotation.quotation_number,
        senderName,
        senderRole,
        message: cleanMessage,
        isForAdmin: !isAdmin,
      }),
    });
  }

  revalidatePath("/wholesale/quotations");
  if (quotation.enquiry_id) {
    revalidatePath(`/admin/enquiries/${quotation.enquiry_id}`);
  }
  return actionSuccess(data, "Message sent.");
}
