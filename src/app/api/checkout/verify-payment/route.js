import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { computeServerOrderTotals, finalizeVerifiedOrder } from "@/lib/checkout";
import { getRazorpayConfig, verifyRazorpaySignature } from "@/lib/payments/provider";
import { normalizeError } from "@/lib/errors";

export async function POST(request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      items,
      couponCode,
      shippingAddress,
      idempotencyKey,
    } = body;

    const rpConfig = getRazorpayConfig();
    if (!rpConfig.isConfigured) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured." },
        { status: 503 }
      );
    }

    const isValid = verifyRazorpaySignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
      secret: rpConfig.keySecret,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const totals = await computeServerOrderTotals({
      items,
      couponCode,
      country: shippingAddress?.country || "India",
    });
    const order = await finalizeVerifiedOrder({
      user,
      shippingAddress,
      totals,
      idempotencyKey,
      paymentInfo: {
        provider: "razorpay",
        providerOrderId: razorpayOrderId,
        providerPaymentId: razorpayPaymentId,
        providerSignature: razorpaySignature,
        status: "captured",
      },
    });

    return NextResponse.json({
      ok: true,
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
