"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, FileText, LifeBuoy, Package, X } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency, formatDate } from "@/utils/format";

const SEEN_KEY = "avshdh_customer_seen_notif_states";

function readSeenStates() {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeSeenStates(map) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function buildOrderFingerprint(order) {
  const shipment = order.shipments?.[0] || {};
  return `${order.status}|${order.payment_status}|${shipment.status || "preparing"}|${
    shipment.tracking_number || ""
  }`;
}

function buildSupportFingerprint(ticket) {
  return `${ticket.status}|${ticket.admin_reply || ""}`;
}

export function CustomerNotifications({ isTransparentHero = false }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [seenMap, setSeenMap] = useState(() =>
    typeof window !== "undefined" ? readSeenStates() : {}
  );
  const knownStatesRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/customer/notifications", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      const orderList = data.orders || [];
      const ticketList = data.supportTickets || [];
      const quoteList = data.quotations || [];
      const quoteMsgList = data.quoteMessages || [];

      const mappedOrders = orderList.map((o) => {
        const shipment = o.shipments?.[0] || {};
        return {
          key: `order:${o.id}`,
          type: "order",
          fp: buildOrderFingerprint(o),
          title: `Order #${o.order_number}`,
          subtitle: `Status: ${o.status} · Shipment: ${
            shipment.status || "preparing"
          }`,
          meta: `${formatCurrency(o.total_amount, o.currency || "INR")} · ${formatDate(
            o.updated_at || o.created_at
          )}`,
          timestamp: o.updated_at || o.created_at,
          href: `/orders/${o.id}`,
        };
      });

      const mappedTickets = ticketList.map((t) => ({
        key: `support:${t.id}`,
        type: "support",
        fp: buildSupportFingerprint(t),
        title: `Support Reply · #${t.order_number}`,
        subtitle: t.admin_reply
          ? t.admin_reply
          : `${t.subject} (${t.status.replace("_", " ")})`,
        meta: `${t.status.replace("_", " ").toUpperCase()} · ${formatDate(
          t.updated_at || t.created_at
        )}`,
        timestamp: t.updated_at || t.created_at,
        href: `/orders/${t.order_id}#order-support`,
      }));

      const mappedQuotes = quoteList.map((q) => ({
        key: `quote:${q.id}`,
        type: "quote",
        fp: `${q.status}|${q.total_amount}`,
        title: `Quotation #${q.quotation_number}`,
        subtitle: `${q.buyer_company || "Bulk Quote"} · ${formatCurrency(
          q.total_amount,
          q.currency || "USD"
        )} (${q.status})`,
        meta: `${q.status.toUpperCase()} · ${formatDate(
          q.updated_at || q.created_at
        )}`,
        timestamp: q.updated_at || q.created_at,
        href: "/wholesale/quotations",
      }));

      const mappedQuoteMsgs = quoteMsgList.map((m) => ({
        key: `qmsg:${m.id}`,
        type: "quote",
        fp: m.id,
        title: `Quote Reply · #${m.quotation_number}`,
        subtitle: m.message,
        meta: `From AVSHDH Organics · ${formatDate(m.created_at)}`,
        timestamp: m.created_at,
        href: "/wholesale/quotations",
      }));

      const combined = [
        ...mappedOrders,
        ...mappedTickets,
        ...mappedQuotes,
        ...mappedQuoteMsgs,
      ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      if (knownStatesRef.current !== null) {
        let changed = false;
        for (const item of combined) {
          const prevFp = knownStatesRef.current[item.key];
          if ((prevFp === undefined && item.type === "quote") || (prevFp && prevFp !== item.fp)) {
            changed = true;
            toast.success(
              item.type === "support"
                ? `Support Updated · ${item.title}`
                : item.type === "quote"
                  ? `New Quote · ${item.title}`
                  : `${item.title} Updated`,
              {
                description: item.subtitle,
                action: {
                  label:
                    item.type === "support"
                      ? "View Reply"
                      : item.type === "quote"
                        ? "View Quote"
                        : "Track Order",
                  onClick: () => router.push(item.href),
                },
              }
            );
          }
        }
        if (changed) {
          router.refresh();
        }
      }

      const nextKnown = {};
      for (const item of combined) {
        nextKnown[item.key] = item.fp;
      }
      knownStatesRef.current = nextKnown;
      setItems(combined.slice(0, 15));
    } catch {
      // Ignore transient errors
    }
  }, [router]);

  useEffect(() => {
    const initial = setTimeout(fetchNotifications, 0);
    const interval = setInterval(fetchNotifications, 12_000);
    const onFocus = () => fetchNotifications();
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchNotifications]);

  const unreadCount = items.filter((item) => seenMap[item.key] !== item.fp).length;

  function markAllRead() {
    const next = { ...seenMap };
    for (const item of items) {
      next[item.key] = item.fp;
    }
    setSeenMap(next);
    writeSeenStates(next);
  }

  function markOneRead(item) {
    const next = { ...seenMap, [item.key]: item.fp };
    setSeenMap(next);
    writeSeenStates(next);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Order notifications"
        className={`relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
          isTransparentHero
            ? "text-white hover:bg-white/15"
            : "text-[#183F20] hover:bg-[#183F20]/10"
        }`}
      >
        <Bell
          className={`h-[18px] w-[18px] ${
            isTransparentHero ? "text-white" : "text-[#183F20]"
          }`}
        />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C6A64B] px-1 text-[10px] font-bold text-[#183F20]">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-3xl border border-[#183F20]/15 bg-white text-[#183F20] shadow-2xl sm:w-96">
          <div className="flex items-center justify-between border-b border-[#183F20]/10 bg-[#F7F7EF] px-5 py-3.5">
            <div>
              <p className="text-sm font-bold text-[#183F20]">
                Order &amp; Support Updates
              </p>
              <p className="text-[11px] text-[#183F20]/65">
                Live updates for your orders &amp; support replies
              </p>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 rounded-full bg-[#183F20]/10 px-2.5 py-1 text-[11px] font-semibold text-[#183F20] hover:bg-[#183F20] hover:text-white"
                >
                  <CheckCheck className="h-3 w-3" />
                  Mark read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-stone-500 hover:bg-stone-200/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-80 divide-y divide-stone-100 overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-stone-500">
                No order notifications yet.
              </div>
            ) : (
              items.map((item) => {
                const isUnread = seenMap[item.key] !== item.fp;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => {
                      markOneRead(item);
                      setOpen(false);
                    }}
                    className={`flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-[#F7F7EF]/70 ${
                      isUnread ? "bg-[#F7F7EF]/55" : "bg-white"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        item.type === "support"
                          ? "bg-amber-100 text-amber-900"
                          : item.type === "quote"
                            ? "bg-[#E2B448]/30 text-[#183F20]"
                            : "bg-[#183F20] text-[#E2B448]"
                      }`}
                    >
                      {item.type === "support" ? (
                        <LifeBuoy className="h-4 w-4" />
                      ) : item.type === "quote" ? (
                        <FileText className="h-4 w-4" />
                      ) : (
                        <Package className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-[#183F20]">
                          {item.title}
                        </p>
                        {isUnread && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#E2B448]" />
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-stone-600">
                        {item.subtitle}
                      </p>
                      <p className="mt-1 text-[10px] font-medium text-stone-400">
                        {item.meta}
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
