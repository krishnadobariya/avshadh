"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser, requireRole, USER_ROLES } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { actionError, actionSuccess } from "@/lib/errors";
import { getEmailConfig, sendEmail } from "@/lib/email/mailer";
import {
  adminNewSupportTicketTemplate,
  supportAdminReplyTemplate,
  supportTicketCreatedTemplate,
} from "@/lib/email/templates";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitOrderSupportAction({
  orderId,
  orderNumber,
  email,
  subject,
  message,
}) {
  const admin = createAdminClient();
  if (!admin) return actionError("Support service is unavailable.");

  const { user, profile } = await getCurrentUser();
  const cleanSubject = String(subject || "").trim();
  const cleanMessage = String(message || "").trim();
  const providedEmail = String(email || "").trim().toLowerCase();

  if (!cleanSubject || !cleanMessage) {
    return actionError("Please select a topic and enter your message.");
  }

  if (!user && (!providedEmail || !EMAIL_RE.test(providedEmail))) {
    return actionError("Please enter a valid email address so we can reply.");
  }

  const { data: order } = await admin
    .from("orders")
    .select("id, order_number, user_id, customer_name, customer_email")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) {
    return actionError("Order not found.");
  }

  if (user && order.user_id && order.user_id !== user.id) {
    return actionError("You do not have permission for this order.");
  }

  if (!user && order.order_number !== orderNumber) {
    return actionError("Order verification failed.");
  }

  const finalEmail =
    providedEmail || user?.email || order.customer_email || "";
  if (!finalEmail || !EMAIL_RE.test(finalEmail)) {
    return actionError("A valid email address is required.");
  }

  const { data, error } = await admin
    .from("order_support_tickets")
    .insert({
      order_id: order.id,
      order_number: order.order_number,
      user_id: user?.id || order.user_id || null,
      customer_name:
        profile?.full_name || order.customer_name || finalEmail.split("@")[0],
      customer_email: finalEmail,
      subject: cleanSubject,
      message: cleanMessage,
      status: "open",
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      return actionError(
        "Support table not found. Please run migration 20261230170000_order_support_tickets.sql in Supabase."
      );
    }
    return actionError(error.message);
  }

  const { adminEmail } = getEmailConfig();
  await Promise.allSettled([
    sendEmail({
      to: finalEmail,
      ...supportTicketCreatedTemplate({
        orderId: order.id,
        orderNumber: order.order_number,
        customerName:
          profile?.full_name || order.customer_name || finalEmail.split("@")[0],
        subject: cleanSubject,
        message: cleanMessage,
      }),
    }),
    sendEmail({
      to: adminEmail,
      replyTo: finalEmail,
      ...adminNewSupportTicketTemplate({
        orderNumber: order.order_number,
        customerName:
          profile?.full_name || order.customer_name || finalEmail.split("@")[0],
        customerEmail: finalEmail,
        subject: cleanSubject,
        message: cleanMessage,
      }),
    }),
  ]);

  revalidatePath(`/orders/${order.id}`);
  revalidatePath("/admin/support");
  return actionSuccess(data, "Support request sent to our team.");
}

export async function replyOrderSupportAction({
  ticketId,
  status,
  adminReply,
}) {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const admin = createAdminClient();
  if (!admin) return actionError("Supabase admin client not configured.");

  const { data, error } = await admin
    .from("order_support_tickets")
    .update({
      status: status || "in_progress",
      admin_reply: String(adminReply || "").trim() || null,
    })
    .eq("id", ticketId)
    .select("order_id, order_number, customer_name, customer_email")
    .single();

  if (error) return actionError(error.message);

  if (data?.customer_email) {
    await sendEmail({
      to: data.customer_email,
      ...supportAdminReplyTemplate({
        orderId: data.order_id,
        orderNumber: data.order_number,
        customerName: data.customer_name,
        status: status || "in_progress",
        adminReply: String(adminReply || "").trim(),
      }),
    });
  }

  revalidatePath("/admin/support");
  if (data?.order_id) {
    revalidatePath(`/orders/${data.order_id}`);
  }
  return actionSuccess(null, "Support ticket updated.");
}
