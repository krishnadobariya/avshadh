import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayConfig, verifyWebhookSignature } from "@/lib/payments/provider";

function sanitizePayload(payload) {
  // Never store card details
  const clone = structuredClone(payload || {});
  if (clone?.payload?.payment?.entity?.card) {
    delete clone.payload.payment.entity.card;
  }
  return clone;
}

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";
    const eventIdHeader = request.headers.get("x-razorpay-event-id") || "";

    const { webhookSecret } = getRazorpayConfig();
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "Webhook secret is not configured." },
        { status: 503 }
      );
    }

    const isValid = verifyWebhookSignature({
      rawBody,
      signature,
      secret: webhookSecret,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody);
    const eventType = String(event.event || "");
    const paymentEntity = event?.payload?.payment?.entity;
    const refundEntity = event?.payload?.refund?.entity;
    const eventId =
      eventIdHeader ||
      `${eventType}:${paymentEntity?.id || refundEntity?.id || event.created_at}`;

    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Admin DB client unavailable." }, { status: 503 });
    }

    // Deduplicate webhook events
    const { data: existingEvent } = await admin
      .from("payment_webhook_events")
      .select("id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (existingEvent) {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    await admin.from("payment_webhook_events").insert({
      provider: "razorpay",
      event_id: eventId,
      event_type: eventType,
      payload: sanitizePayload(event),
    });

    if (eventType === "payment.captured" && paymentEntity) {
      const { data: payRow } = await admin
        .from("payments")
        .update({
          status: "captured",
          provider_payment_id: paymentEntity.id,
          paid_at: new Date().toISOString(),
        })
        .eq("provider_order_id", paymentEntity.order_id)
        .select("order_id")
        .maybeSingle();

      if (payRow?.order_id) {
        await admin
          .from("orders")
          .update({ payment_status: "paid", status: "confirmed" })
          .eq("id", payRow.order_id);
      }
    } else if (eventType === "payment.failed" && paymentEntity) {
      const { data: payRow } = await admin
        .from("payments")
        .update({
          status: "failed",
          provider_payment_id: paymentEntity.id,
          failure_reason:
            paymentEntity.error_description || paymentEntity.error_reason || "Payment failed",
        })
        .eq("provider_order_id", paymentEntity.order_id)
        .select("order_id")
        .maybeSingle();

      if (payRow?.order_id) {
        await admin
          .from("orders")
          .update({ payment_status: "failed" })
          .eq("id", payRow.order_id);
      }
    } else if (
      (eventType === "refund.created" || eventType === "refund.processed") &&
      refundEntity
    ) {
      const { data: payRow } = await admin
        .from("payments")
        .update({
          status: "refunded",
          refund_id: refundEntity.id,
          refund_status: refundEntity.status || "processed",
          refund_amount: Number(refundEntity.amount || 0) / 100,
        })
        .eq("provider_payment_id", refundEntity.payment_id)
        .select("order_id")
        .maybeSingle();

      if (payRow?.order_id) {
        await admin
          .from("orders")
          .update({ payment_status: "refunded" })
          .eq("id", payRow.order_id);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Webhook processing failed." },
      { status: 500 }
    );
  }
}
