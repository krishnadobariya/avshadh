import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Fetch and merge all chat history (Order Support + Quotation Discussions)
 * for a given customer email and/or userId.
 */
export async function getUnifiedCustomerChat({ email = "", userId = null }) {
  const admin = createAdminClient();
  if (!admin) {
    return { timeline: [], latestOrder: null, latestQuotation: null };
  }

  const cleanEmail = String(email || "").trim();
  if (!cleanEmail && !userId) {
    return { timeline: [], latestOrder: null, latestQuotation: null };
  }

  let supportQuery = admin
    .from("order_support_tickets")
    .select("*")
    .order("created_at", { ascending: true });

  let quoteQuery = admin
    .from("quotations")
    .select("*, quotation_messages ( * )")
    .order("created_at", { ascending: true });

  if (userId && cleanEmail) {
    supportQuery = supportQuery.or(
      `user_id.eq.${userId},customer_email.ilike.${cleanEmail}`
    );
    quoteQuery = quoteQuery.or(
      `user_id.eq.${userId},buyer_email.ilike.${cleanEmail}`
    );
  } else if (cleanEmail) {
    supportQuery = supportQuery.ilike("customer_email", cleanEmail);
    quoteQuery = quoteQuery.ilike("buyer_email", cleanEmail);
  } else {
    supportQuery = supportQuery.eq("user_id", userId);
    quoteQuery = quoteQuery.eq("user_id", userId);
  }

  const [supportRes, quoteRes] = await Promise.all([supportQuery, quoteQuery]);

  const tickets = supportRes.error ? [] : supportRes.data || [];
  let quotes = quoteRes.error ? [] : quoteRes.data || [];

  // Fallback if quotation_messages table hasn't been created yet
  if (
    quoteRes.error &&
    String(quoteRes.error.message || "").includes("quotation_messages")
  ) {
    const fallback = cleanEmail
      ? await admin
          .from("quotations")
          .select("*")
          .ilike("buyer_email", cleanEmail)
          .order("created_at", { ascending: true })
      : await admin
          .from("quotations")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: true });
    quotes = fallback.data || [];
  }

  const timeline = [];

  for (const t of tickets) {
    timeline.push({
      id: `sup-user-${t.id}`,
      source: "support",
      refLabel: `Order #${t.order_number} · ${t.subject}`,
      senderRole: "customer",
      senderName: t.customer_name || "Customer",
      message: t.message,
      status: t.status,
      timestamp: t.created_at,
    });
    if (t.admin_reply) {
      timeline.push({
        id: `sup-admin-${t.id}`,
        source: "support",
        refLabel: `Order #${t.order_number}`,
        senderRole: "admin",
        senderName: "From AVSHDH Organics",
        message: t.admin_reply,
        status: t.status,
        timestamp: t.updated_at || t.created_at,
      });
    }
  }

  for (const q of quotes) {
    timeline.push({
      id: `quote-event-${q.id}`,
      source: "quote_event",
      refLabel: `Quote #${q.quotation_number}`,
      senderRole: "system",
      senderName: "Quotation",
      message: `Quote #${q.quotation_number} (${q.currency || "USD"} ${q.total_amount}) · ${q.status}`,
      status: q.status,
      timestamp: q.created_at,
    });
    for (const m of q.quotation_messages || []) {
      timeline.push({
        id: `qmsg-${m.id}`,
        source: "quote",
        refLabel: `Quote #${q.quotation_number}`,
        senderRole: m.sender_role === "admin" ? "admin" : "customer",
        senderName:
          m.sender_role === "admin" ? "From AVSHDH Organics" : m.sender_name,
        message: m.message,
        status: q.status,
        timestamp: m.created_at,
      });
    }
  }

  timeline.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  const latestTicket = tickets.length ? tickets[tickets.length - 1] : null;
  const latestQuotation = quotes.length ? quotes[quotes.length - 1] : null;

  return {
    timeline,
    latestTicketId: latestTicket?.id || null,
    latestTicketStatus: latestTicket?.status || "in_progress",
    latestQuotationId: latestQuotation?.id || null,
  };
}
