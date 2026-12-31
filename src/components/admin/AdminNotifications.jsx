"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Globe, LifeBuoy, Mail, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency, formatDate } from "@/utils/format";

const STORAGE_KEY = "avshdh_admin_seen_notif_ids";

function readSeenIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function writeSeenIds(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set].slice(-100)));
  } catch {
    // Ignore storage errors
  }
}

export function AdminNotifications() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [seenIds, setSeenIds] = useState(() =>
    typeof window !== "undefined" ? readSeenIds() : new Set()
  );
  const knownIdsRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/notifications", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();

      const mappedOrders = (data.orders || []).map((o) => ({
        key: `order:${o.id}`,
        type: "order",
        title: `New Order ${o.order_number}`,
        subtitle: `${o.customer_name || o.customer_email || "Customer"} · ${formatCurrency(
          o.total_amount,
          o.currency || "INR"
        )}`,
        status: o.status,
        createdAt: o.created_at,
        href: `/admin/orders#order-${o.order_number}`,
      }));

      const mappedEnquiries = (data.enquiries || []).map((e) => ({
        key: `enquiry:${e.id}`,
        type: "enquiry",
        title: `B2B Enquiry · ${e.company_name || e.contact_name}`,
        subtitle:
          e.enquiry_type === "international_export"
            ? "International Export"
            : "Domestic Wholesale",
        status: e.status,
        createdAt: e.created_at,
        href: `/admin/enquiries/${e.id}`,
      }));

      const mappedSupport = (data.supportTickets || []).map((t) => ({
        key: `support:${t.id}`,
        type: "support",
        title: `Order Support · #${t.order_number}`,
        subtitle: `${t.customer_name || t.customer_email} · ${t.subject}`,
        status: t.status,
        createdAt: t.created_at,
        href: `/admin/support?chat=${encodeURIComponent(t.customer_email || "")}`,
      }));

      const mappedQuoteMsgs = (data.quotationMessages || []).map((m) => ({
        key: `qmsg:${m.id}`,
        type: "quote",
        title: `Quote Query · #${m.quotations?.quotation_number || "Quote"}`,
        subtitle: `${m.sender_name}: ${m.message}`,
        status: "new",
        createdAt: m.created_at,
        href: m.quotations?.enquiry_id
          ? `/admin/enquiries/${m.quotations.enquiry_id}`
          : "/admin/enquiries",
      }));

      const mappedContacts = (data.contactMessages || []).map((c) => ({
        key: `contact:${c.id}`,
        type: "contact",
        title: `Contact Message · ${c.name}`,
        subtitle: c.subject || c.message,
        status: c.status || "new",
        createdAt: c.created_at,
        href: "/admin/support?tab=contact",
      }));

      const combined = [
        ...mappedOrders,
        ...mappedEnquiries,
        ...mappedSupport,
        ...mappedQuoteMsgs,
        ...mappedContacts,
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Detect brand-new orders/enquiries or status updates (e.g. customer confirmed delivery)
      if (knownIdsRef.current !== null) {
        const fresh = [];
        const updatedUnread = [];

        for (const item of combined) {
          const prevStatus = knownIdsRef.current[item.key];
          if (prevStatus === undefined) {
            fresh.push(item);
          } else if (prevStatus !== item.status && item.status === "delivered") {
            fresh.push({
              ...item,
              title: `Delivery Confirmed · ${item.title.replace("New Order ", "")}`,
            });
            updatedUnread.push(item.key);
          }
        }

        if (updatedUnread.length > 0) {
          setSeenIds((prev) => {
            const next = new Set(prev);
            for (const k of updatedUnread) next.delete(k);
            writeSeenIds(next);
            return next;
          });
        }

        for (const item of fresh.slice(0, 3)) {
          toast.success(item.title, {
            description: item.subtitle,
            action: {
              label: "View",
              onClick: () => router.push(item.href),
            },
          });
        }
        if (fresh.length > 0) {
          router.refresh();
        }
      }

      const nextKnown = {};
      for (const item of combined) {
        nextKnown[item.key] = item.status;
      }
      knownIdsRef.current = nextKnown;
      setItems(combined.slice(0, 15));
    } catch {
      // Ignore transient network errors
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

  const unreadCount = items.filter((i) => !seenIds.has(i.key)).length;

  function markAllRead() {
    const next = new Set(seenIds);
    for (const item of items) next.add(item.key);
    setSeenIds(next);
    writeSeenIds(next);
  }

  function markOneRead(key) {
    const next = new Set(seenIds);
    next.add(key);
    setSeenIds(next);
    writeSeenIds(next);
  }

  return (
    <div className="relative mb-5 flex items-center justify-end">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        title="Notifications"
        className="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#183F20]/15 bg-white text-[#183F20] shadow-xs transition-all hover:border-[#183F20]/30 hover:shadow-sm"
      >
        <Bell className="h-4 w-4 text-[#183F20]" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#E2B448] px-1.5 py-0.5 text-[10px] font-bold text-[#183F20] shadow-xs">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-3xl border border-[#183F20]/15 bg-white shadow-2xl sm:w-96">
          <div className="flex items-center justify-between border-b border-[#183F20]/10 bg-[#F7F7EF] px-5 py-3.5">
            <div>
              <p className="text-sm font-bold text-[#183F20]">
                Order &amp; Enquiry Alerts
              </p>
              <p className="text-[11px] text-[#183F20]/65">
                Auto-refreshes every 12 seconds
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

          <div className="max-h-96 divide-y divide-stone-100 overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-stone-500">
                No orders or enquiries yet.
              </div>
            ) : (
              items.map((item) => {
                const isUnread = !seenIds.has(item.key);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => {
                      markOneRead(item.key);
                      setOpen(false);
                      if (item.type === "support") {
                        const emailMatch = item.href.split("chat=")[1];
                        if (emailMatch) {
                          window.dispatchEvent(
                            new CustomEvent("admin-open-support-chat", {
                              detail: decodeURIComponent(emailMatch),
                            })
                          );
                        }
                      }
                    }}
                    className={`flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-[#F7F7EF]/70 ${
                      isUnread ? "bg-[#F7F7EF]/50" : "bg-white"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        item.type === "order"
                          ? "bg-[#183F20] text-[#E2B448]"
                          : item.type === "support"
                            ? "bg-amber-100 text-amber-900"
                            : item.type === "contact"
                              ? "bg-sky-100 text-sky-900"
                              : "bg-[#E2B448]/25 text-[#183F20]"
                      }`}
                    >
                      {item.type === "order" ? (
                        <ShoppingBag className="h-4 w-4" />
                      ) : item.type === "support" ? (
                        <LifeBuoy className="h-4 w-4" />
                      ) : item.type === "contact" ? (
                        <Mail className="h-4 w-4" />
                      ) : (
                        <Globe className="h-4 w-4" />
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
                      <p className="mt-0.5 truncate text-xs text-stone-600">
                        {item.subtitle}
                      </p>
                      <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-stone-400">
                        {item.status} · {formatDate(item.createdAt)}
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
