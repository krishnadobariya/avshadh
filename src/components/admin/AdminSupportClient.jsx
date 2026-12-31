"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  LifeBuoy,
  Mail,
  MessageSquare,
  Phone,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { replyOrderSupportAction } from "@/actions/support.actions";
import { updateContactMessageStatusAction } from "@/actions/contact.actions";
import { formatDate } from "@/utils/format";
import { Button } from "@/components/ui/Button";

export function AdminSupportClient({
  tickets = [],
  contactMessages = [],
  tableMissing = false,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const chatParam = searchParams.get("chat");
  const tabParam = searchParams.get("tab");
  const [section, setSection] = useState(
    tabParam === "contact" ? "contact" : "support"
  );
  const [filter, setFilter] = useState("all");
  const [selectedEmail, setSelectedEmail] = useState(chatParam || null);
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState("in_progress");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (tabParam === "contact") {
      const t = setTimeout(() => setSection("contact"), 0);
      return () => clearTimeout(t);
    }
    if (tabParam === "support") {
      const t = setTimeout(() => setSection("support"), 0);
      return () => clearTimeout(t);
    }
  }, [tabParam]);

  useEffect(() => {
    const handler = (e) => {
      if (e.detail) {
        setSelectedEmail(e.detail);
      }
    };
    window.addEventListener("admin-open-support-chat", handler);
    return () => window.removeEventListener("admin-open-support-chat", handler);
  }, []);

  // Group tickets user-wise by customer_email
  const userThreads = useMemo(() => {
    const map = new Map();
    for (const t of tickets) {
      const emailKey = String(t.customer_email || "guest").toLowerCase();
      if (!map.has(emailKey)) {
        map.set(emailKey, {
          email: t.customer_email,
          name: t.customer_name || emailKey.split("@")[0],
          tickets: [],
          latestTicket: t,
        });
      }
      const group = map.get(emailKey);
      group.tickets.push(t);
      if (
        new Date(t.updated_at || t.created_at) >
        new Date(group.latestTicket.updated_at || group.latestTicket.created_at)
      ) {
        group.latestTicket = t;
      }
    }

    return [...map.values()]
      .map((group) => {
        // Sort tickets chronologically inside the chat drawer (oldest -> newest)
        const chronological = [...group.tickets].sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at)
        );
        const latest = group.latestTicket;
        const lastMessage = latest.admin_reply
          ? `AVSHDH: ${latest.admin_reply}`
          : latest.message;

        return {
          ...group,
          tickets: chronological,
          latest,
          lastMessage,
          latestDate: latest.updated_at || latest.created_at,
        };
      })
      .sort((a, b) => new Date(b.latestDate) - new Date(a.latestDate));
  }, [tickets]);

  const filteredThreads = userThreads.filter((thread) =>
    filter === "all" ? true : thread.latest.status === filter
  );

  const activeThread = useMemo(
    () =>
      selectedEmail
        ? userThreads.find(
            (t) => t.email.toLowerCase() === selectedEmail.toLowerCase()
          ) || null
        : null,
    [userThreads, selectedEmail]
  );

  function openDrawer(thread) {
    setSelectedEmail(thread.email);
    setReplyText("");
    setReplyStatus(
      thread.latest.status === "open" ? "in_progress" : thread.latest.status
    );
  }

  async function handleSendReply(e) {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    setSaving(true);
    const targetTicket = activeThread.latest;
    const res = await replyOrderSupportAction({
      ticketId: targetTicket.id,
      status: replyStatus,
      adminReply: replyText.trim(),
    });
    setSaving(false);
    if (!res.ok) return toast.error(res.error || "Failed to send reply.");
    toast.success("Reply sent to customer.");
    setReplyText("");
    router.refresh();
  }

  if (tableMissing) {
    return (
      <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        <p className="font-semibold">
          Database migration required:{" "}
          <code className="font-mono">public.order_support_tickets</code> table
          not found.
        </p>
        <p className="mt-1 text-xs text-amber-900">
          Run{" "}
          <code className="font-mono">
            supabase/migrations/20261230170000_order_support_tickets.sql
          </code>{" "}
          in your Supabase SQL Editor, then refresh this page.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Section Switcher: Order Support vs Contact Messages */}
      <div className="inline-flex rounded-full border border-[#183F20]/15 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setSection("support")}
          className={`cursor-pointer rounded-full px-5 py-2 text-xs font-bold transition-colors ${
            section === "support"
              ? "bg-[#183F20] text-white"
              : "text-[#183F20]/75 hover:text-[#183F20]"
          }`}
        >
          Order Support ({userThreads.length})
        </button>
        <button
          type="button"
          onClick={() => setSection("contact")}
          className={`cursor-pointer rounded-full px-5 py-2 text-xs font-bold transition-colors ${
            section === "contact"
              ? "bg-[#183F20] text-white"
              : "text-[#183F20]/75 hover:text-[#183F20]"
          }`}
        >
          Contact Messages ({contactMessages.length})
        </button>
      </div>

      {section === "contact" ? (
        contactMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#183F20]/20 bg-white px-6 py-14 text-center">
            <Mail className="h-9 w-9 text-[#183F20]/35" />
            <p className="mt-3 text-sm font-semibold text-[#183F20]">
              No contact messages yet
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Messages submitted from the Get In Touch form on /contact will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#183F20]/10 bg-[#F7F7EF] text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
                <tr>
                  <th className="px-6 py-4">Sender</th>
                  <th className="px-6 py-4">Subject &amp; Message</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#183F20]/10">
                {contactMessages.map((msg) => (
                  <tr key={msg.id} className="hover:bg-[#F7F7EF]/50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#183F20]">{msg.name}</p>
                      <p className="text-xs text-stone-500">{msg.email}</p>
                      {msg.phone ? (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-stone-500">
                          <Phone className="h-3 w-3" />
                          {msg.phone}
                        </p>
                      ) : null}
                    </td>
                    <td className="max-w-md px-6 py-4">
                      <p className="text-xs font-bold text-[#183F20]">
                        {msg.subject || "General Enquiry"}
                      </p>
                      <p className="mt-1 whitespace-pre-line text-xs text-stone-600">
                        {msg.message}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-stone-500">
                      {formatDate(msg.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                          msg.status === "replied"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {msg.status || "new"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || "Your enquiry at AVSHDH ORGANICS")}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#183F20] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#245C28]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#E2B448]" />
                          Reply
                        </a>
                        {msg.status !== "replied" ? (
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await updateContactMessageStatusAction({
                                id: msg.id,
                                status: "replied",
                              });
                              if (res.ok) {
                                toast.success("Marked as replied.");
                                router.refresh();
                              } else {
                                toast.error(res.error);
                              }
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#183F20]/20 bg-[#F7F7EF] px-3 py-1.5 text-xs font-semibold text-[#183F20] hover:bg-[#EEF2E6]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#245C28]" />
                            Done
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
      <>
      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `All Conversations (${userThreads.length})` },
          {
            key: "open",
            label: `Open (${userThreads.filter((t) => t.latest.status === "open").length})`,
          },
          {
            key: "in_progress",
            label: `In Progress (${userThreads.filter((t) => t.latest.status === "in_progress").length})`,
          },
          {
            key: "resolved",
            label: `Resolved (${userThreads.filter((t) => t.latest.status === "resolved").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              filter === tab.key
                ? "bg-[#183F20] text-white"
                : "border border-[#183F20]/15 bg-white text-[#183F20]/80 hover:bg-[#F7F7EF]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* User-Wise Support Table */}
      {filteredThreads.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#183F20]/20 bg-white px-6 py-14 text-center">
          <LifeBuoy className="h-9 w-9 text-[#183F20]/35" />
          <p className="mt-3 text-sm font-semibold text-[#183F20]">
            No support conversations found
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Customer questions submitted from any order page will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#183F20]/10 bg-[#F7F7EF] text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
              <tr>
                <th className="px-6 py-4">Customer Email</th>
                <th className="px-6 py-4">Last Chat</th>
                <th className="px-6 py-4">Issue Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Chat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183F20]/10">
              {filteredThreads.map((thread) => (
                <tr
                  key={thread.email}
                  onClick={() => openDrawer(thread)}
                  className="cursor-pointer transition-colors hover:bg-[#F7F7EF]/60"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#183F20] text-xs font-bold text-[#E2B448]">
                        {thread.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#183F20]">
                          {thread.name}
                        </p>
                        <p className="truncate text-xs text-stone-500">
                          {thread.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="max-w-xs px-6 py-4">
                    <p className="text-[11px] font-semibold text-[#245C28]">
                      #{thread.latest.order_number} · {thread.latest.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-600">
                      {thread.lastMessage}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-stone-600">
                    {formatDate(thread.latestDate)}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                        thread.latest.status === "resolved"
                          ? "bg-emerald-100 text-emerald-800"
                          : thread.latest.status === "in_progress"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-[#183F20] text-[#E2B448]"
                      }`}
                    >
                      {thread.latest.status.replace("_", " ")}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDrawer(thread);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-3.5 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Open Chat ({thread.tickets.length})
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </>
      )}

      {/* Slide-Over Full Chat Drawer */}
      {activeThread && (
        <div
          onClick={() => {
            setSelectedEmail(null);
            if (chatParam) {
              router.replace("/admin/support", { scroll: false });
            }
          }}
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#183F20]/10 bg-[#183F20] px-6 py-4 text-white">
              <div className="min-w-0">
                <p className="truncate font-serif text-lg font-bold">
                  {activeThread.name}
                </p>
                <p className="flex items-center gap-1.5 truncate text-xs text-white/80">
                  <Mail className="h-3.5 w-3.5 text-[#E2B448]" />
                  {activeThread.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedEmail(null);
                  if (chatParam) {
                    router.replace("/admin/support", { scroll: false });
                  }
                }}
                className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Chat Thread Messages */}
            <div className="flex-1 space-y-5 overflow-y-auto bg-[#F7F7EF]/60 p-5">
              {activeThread.tickets.map((t) => (
                <div key={t.id} className="space-y-3">
                  {/* Order / Topic Divider */}
                  <div className="flex justify-center">
                    <span className="rounded-full border border-[#183F20]/10 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#183F20]/70">
                      Order #{t.order_number} · {t.subject}
                    </span>
                  </div>

                  {/* Customer Message Bubble (Left) */}
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-[#183F20]/10 bg-white px-4 py-3 text-sm text-[#183F20] shadow-2xs">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        {t.customer_name} · {formatDate(t.created_at)}
                      </p>
                      <p className="mt-1 leading-relaxed">{t.message}</p>
                    </div>
                  </div>

                  {/* Admin Reply Bubble (Right) */}
                  {t.admin_reply && (
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#183F20] px-4 py-3 text-sm text-white shadow-xs">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#E2B448]">
                          From AVSHDH Organics ·{" "}
                          {formatDate(t.updated_at || t.created_at)}
                        </p>
                        <p className="mt-1 leading-relaxed">{t.admin_reply}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Reply Composer */}
            <form
              onSubmit={handleSendReply}
              className="space-y-3 border-t border-[#183F20]/10 bg-white p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#183F20]/70">
                  Replying to Order #{activeThread.latest.order_number}
                </span>
                <select
                  value={replyStatus}
                  onChange={(e) => setReplyStatus(e.target.value)}
                  className="rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-3 py-1 text-xs font-semibold text-[#183F20] focus:border-[#E2B448] focus:outline-none"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply to the customer..."
                  className="flex-1 rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none"
                />
                <Button type="submit" disabled={saving}>
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  {saving ? "Sending..." : "Send"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
