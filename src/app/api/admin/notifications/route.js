import { NextResponse } from "next/server";
import { getCurrentUser, USER_ROLES } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { user, profile } = await getCurrentUser();
    if (!user || profile?.role !== USER_ROLES.ADMIN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json({ orders: [], enquiries: [] });
    }

    const [ordersRes, enquiriesRes, supportRes, quoteMsgRes, contactRes] =
      await Promise.all([
        admin
          .from("orders")
          .select(
            "id, order_number, customer_name, customer_email, total_amount, currency, status, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(12),
        admin
          .from("enquiries")
          .select(
            "id, company_name, contact_name, enquiry_type, status, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(8),
        admin
          .from("order_support_tickets")
          .select(
            "id, order_number, customer_name, customer_email, subject, status, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(8),
        admin
          .from("quotation_messages")
          .select(
            "id, quotation_id, sender_name, message, created_at, quotations ( quotation_number, enquiry_id )"
          )
          .eq("sender_role", "buyer")
          .order("created_at", { ascending: false })
          .limit(8),
        admin
          .from("contact_messages")
          .select("id, name, email, subject, message, status, created_at")
          .order("created_at", { ascending: false })
          .limit(8),
      ]);

    return NextResponse.json({
      orders: ordersRes.data || [],
      enquiries: enquiriesRes.data || [],
      supportTickets: supportRes.error ? [] : supportRes.data || [],
      quotationMessages: quoteMsgRes.error ? [] : quoteMsgRes.data || [],
      contactMessages: contactRes.error ? [] : contactRes.data || [],
    });
  } catch {
    return NextResponse.json({ orders: [], enquiries: [] });
  }
}
