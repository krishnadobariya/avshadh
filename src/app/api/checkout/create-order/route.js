import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { computeServerOrderTotals, finalizeVerifiedOrder } from "@/lib/checkout";
import { createRazorpayClient } from "@/lib/payments/provider";
import { normalizeError } from "@/lib/errors";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const rlKey =
      user?.id || request.headers.get("x-forwarded-for") || "guest";
    const rl = checkRateLimit(`checkout:${rlKey}`, { limit: 15, windowMs: 60_000 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { items, couponCode, shippingAddress, idempotencyKey } = body;

    const customerEmail = user?.email || shippingAddress?.email;
    if (!shippingAddress?.fullName || !shippingAddress?.phone || !customerEmail) {
      return NextResponse.json(
        { error: "Full name, email, and phone number are required." },
        { status: 400 }
      );
    }

    if (idempotencyKey) {
      const admin = createAdminClient();
      if (admin) {
        const { data: existing } = await admin
          .from("orders")
          .select("id, order_number")
          .eq("idempotency_key", idempotencyKey)
          .maybeSingle();

        if (existing) {
          return NextResponse.json({
            alreadyProcessed: true,
            orderId: existing.id,
            orderNumber: existing.order_number,
          });
        }
      }
    }

    const totals = await computeServerOrderTotals({
      items,
      couponCode,
      country: shippingAddress?.country || "India",
    });
    const rp = createRazorpayClient();

    if (rp) {
      const rpOrder = await rp.client.orders.create({
        amount: Math.round(totals.totalAmount * 100),
        currency: totals.currency,
        receipt: idempotencyKey || `rcpt_${Date.now()}`,
      });

      return NextResponse.json({
        mode: "razorpay",
        isSandbox: rp.config.isSandbox,
        keyId: rp.config.keyId,
        razorpayOrderId: rpOrder.id,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        totals: {
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          totalAmount: totals.totalAmount,
        },
      });
    }

    const order = await finalizeVerifiedOrder({
      user,
      shippingAddress,
      totals,
      idempotencyKey,
      paymentInfo: {
        provider: "other",
        status: "pending",
      },
    });

    return NextResponse.json({
      mode: "pending_payment",
      orderId: order.id,
      orderNumber: order.order_number,
    });
  } catch (err) {
    const normalized = normalizeError(err);
    return NextResponse.json(
      { error: normalized.message },
      { status: normalized.status || 500 }
    );
  }
}
