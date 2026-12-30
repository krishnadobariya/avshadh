import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { user } = await getCurrentUser();
    if (!user) {
      return NextResponse.json({
        orders: [],
        supportTickets: [],
        quotations: [],
      });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({
        orders: [],
        supportTickets: [],
        quotations: [],
      });
    }

    const admin = createAdminClient() || supabase;

    let quoteQuery = admin
      .from("quotations")
      .select(
        "id, quotation_number, buyer_company, total_amount, currency, status, updated_at, created_at"
      )
      .order("updated_at", { ascending: false })
      .limit(10);

    if (user.email) {
      quoteQuery = quoteQuery.or(
        `user_id.eq.${user.id},buyer_email.ilike.${user.email}`
      );
    } else {
      quoteQuery = quoteQuery.eq("user_id", user.id);
    }

    const [ordersRes, supportRes, quoteRes] = await Promise.all([
      supabase
        .from("orders")
        .select(
          `
          id,
          order_number,
          status,
          payment_status,
          total_amount,
          currency,
          updated_at,
          created_at,
          shipments ( status, carrier, tracking_number, updated_at )
        `
        )
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(12),
      supabase
        .from("order_support_tickets")
        .select(
          "id, order_id, order_number, subject, status, admin_reply, updated_at, created_at"
        )
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(10),
      quoteQuery,
    ]);

    const quoteRows = quoteRes.error ? [] : quoteRes.data || [];
    let quoteAdminMsgs = [];
    if (quoteRows.length > 0) {
      const { data: msgRows } = await admin
        .from("quotation_messages")
        .select("id, quotation_id, message, created_at")
        .in(
          "quotation_id",
          quoteRows.map((q) => q.id)
        )
        .eq("sender_role", "admin")
        .order("created_at", { ascending: false })
        .limit(10);
      if (msgRows) {
        const quoteMap = new Map(quoteRows.map((q) => [q.id, q.quotation_number]));
        quoteAdminMsgs = msgRows.map((m) => ({
          ...m,
          quotation_number: quoteMap.get(m.quotation_id) || "Quote",
        }));
      }
    }

    return NextResponse.json({
      orders: ordersRes.error ? [] : ordersRes.data || [],
      supportTickets: supportRes.error ? [] : supportRes.data || [],
      quotations: quoteRows,
      quoteMessages: quoteAdminMsgs,
    });
  } catch {
    return NextResponse.json({
      orders: [],
      supportTickets: [],
      quotations: [],
    });
  }
}
