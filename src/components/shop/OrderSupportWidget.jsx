"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LifeBuoy, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { submitOrderSupportAction } from "@/actions/support.actions";
import { formatDate } from "@/utils/format";
import { Button } from "@/components/ui/Button";

const SUPPORT_TOPICS = [
  "Order Status & Tracking",
  "Delivery Delay",
  "Damaged or Wrong Item",
  "Payment / Invoice / Receipt",
  "Modify or Cancel Order",
  "Other Enquiry",
];

export function OrderSupportWidget({
  orderId,
  orderNumber,
  defaultEmail = "",
  isAuthenticated = false,
  tickets = [],
}) {
  const router = useRouter();
  const [open, setOpen] = useState(tickets.length > 0);
  const [sending, setSending] = useState(false);
  const [email, setEmail] = useState(defaultEmail);
  const [subject, setSubject] = useState(
    tickets[0]?.subject || SUPPORT_TOPICS[0]
  );
  const [message, setMessage] = useState("");

  const hasExistingChat = tickets.length > 0;
  const chronologicalTickets = [...tickets].sort(
    (a, b) => new Date(a.created_at) - new Date(b.created_at)
  );
  const latestTicket = chronologicalTickets[chronologicalTickets.length - 1];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isAuthenticated && !email.trim()) {
      toast.error("Please enter your email address for support.");
      return;
    }
    if (!message.trim()) return;

    setSending(true);
    const res = await submitOrderSupportAction({
      orderId,
      orderNumber,
      email: email.trim(),
      subject: hasExistingChat ? latestTicket?.subject || subject : subject,
      message: message.trim(),
    });
    setSending(false);

    if (!res.ok) {
      toast.error(res.error || "Could not send message.");
      return;
    }

    toast.success(hasExistingChat ? "Reply sent." : res.message);
    setMessage("");
    setOpen(true);
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";

  return (
    <div
      id="order-support"
      className="scroll-mt-24 rounded-3xl border border-[#183F20]/10 bg-[#F7F7EF]/80 p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#183F20] text-[#E2B448]">
            <LifeBuoy className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-[#183F20]">
              {hasExistingChat
                ? `Order Support Chat · #${orderNumber}`
                : "Need Help With This Order?"}
            </h3>
            <p className="text-xs text-stone-600">
              {hasExistingChat
                ? `Topic: ${latestTicket?.subject} · Status: ${latestTicket?.status?.replace("_", " ")}`
                : `Ask our support team about delivery, items, or invoices for Order #${orderNumber}.`}
            </p>
          </div>
        </div>

        {!hasExistingChat && (
          <Button
            type="button"
            size="sm"
            onClick={() => setOpen((prev) => !prev)}
          >
            <MessageSquare className="mr-1.5 h-4 w-4" />
            {open ? "Close Support" : "Order Support"}
          </Button>
        )}
      </div>

      {/* First-time Support Form (only when no chat exists yet) */}
      {!hasExistingChat && open && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 grid gap-4 border-t border-[#183F20]/10 pt-5 sm:grid-cols-2"
        >
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
              {!isAuthenticated ? "Your Email ID *" : "Reply Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com (required for reply)"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
              Support Topic
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={inputClass}
            >
              {SUPPORT_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
              Your Message *
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what you need help with..."
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={sending}>
              <Send className="mr-1.5 h-4 w-4" />
              {sending ? "Sending..." : "Start Support Chat"}
            </Button>
          </div>
        </form>
      )}

      {/* Continuous Chat Thread + Inline Reply Box */}
      {hasExistingChat && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#183F20]/10 bg-white">
          <div className="max-h-96 space-y-3 overflow-y-auto p-4 text-xs sm:p-5">
            {chronologicalTickets.map((t) => (
              <div key={t.id} className="space-y-3">
                {/* Customer Bubble (Right) */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#F7F7EF] px-4 py-2.5 text-[#183F20]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      You · {formatDate(t.created_at)}
                    </p>
                    <p className="mt-1 leading-relaxed">{t.message}</p>
                  </div>
                </div>

                {/* AVSHDH Reply Bubble (Left) */}
                {t.admin_reply && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#183F20] px-4 py-2.5 text-white">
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

          <form
            onSubmit={handleSubmit}
            className="space-y-2.5 border-t border-[#183F20]/10 bg-[#F7F7EF]/50 p-4"
          >
            {!isAuthenticated && (
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your Email ID * (required for reply)"
                className="w-full rounded-full border border-[#183F20]/15 bg-white px-4 py-2 text-xs text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:outline-none"
              />
            )}
            <div className="flex gap-2">
              <input
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Continue chat with AVSHDH Organics..."
                className="flex-1 rounded-full border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:outline-none"
              />
              <Button type="submit" disabled={sending}>
                <Send className="mr-1.5 h-3.5 w-3.5" />
                {sending ? "Sending..." : "Send"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
