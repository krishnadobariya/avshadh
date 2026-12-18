"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { createRazorpayClient } from "@/lib/payments/provider";
import { actionError, actionSuccess } from "@/lib/errors";

export async function initiateRefundAction({ paymentId, amount }) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const admin = createAdminClient();
  if (!admin) return actionError("Server admin client not configured.");

  const { data: payment } = await admin
    .from("payments")
    .select("*")
    .eq("id", paymentId)
    .maybeSingle();

  if (!payment) return actionError("Payment record not found.");
  if (payment.status !== "captured") {
    return actionError("Only captured payments can be refunded.");
  }

  const refundAmount = Number(amount || payment.amount);
  let refundId = `manual_ref_${Date.now()}`;
  let refundStatus = "processed";

  if (payment.provider === "razorpay" && payment.provider_payment_id) {
    const rp = createRazorpayClient();
    if (rp) {
      const rpRefund = await rp.client.payments.refund(payment.provider_payment_id, {
        amount: Math.round(refundAmount * 100),
      });
      refundId = rpRefund.id;
      refundStatus = rpRefund.status || "processed";
    }
  }

  await admin
    .from("payments")
    .update({
      status: "refunded",
      refund_id: refundId,
      refund_status: refundStatus,
      refund_amount: refundAmount,
    })
    .eq("id", payment.id);

  await admin
    .from("orders")
    .update({ payment_status: "refunded" })
    .eq("id", payment.order_id);

  revalidatePath("/admin/transactions");
  revalidatePath("/admin/orders");
  return actionSuccess(null, `Refund ${refundId} recorded.`);
}

export async function getAdminTransactions() {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("payments")
    .select("*, orders ( order_number, customer_name, customer_email )")
    .order("created_at", { ascending: false });

  return data || [];
}
