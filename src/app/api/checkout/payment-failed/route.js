import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Records a failed payment attempt without confirming any order.
 */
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
    const admin = createAdminClient();
    if (admin && body.razorpayOrderId) {
      await admin
        .from("payments")
        .update({
          status: "failed",
          failure_reason: String(body.reason || "Payment failed or cancelled"),
        })
        .eq("provider_order_id", body.razorpayOrderId)
        .eq("user_id", user.id);
    }

    return NextResponse.json({ recorded: true });
  } catch {
    return NextResponse.json({ recorded: false }, { status: 500 });
  }
}
