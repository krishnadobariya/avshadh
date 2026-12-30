"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { sendQuotationMessageAction } from "@/actions/wholesale.actions";
import { formatCurrency, formatDate } from "@/utils/format";
import { Button } from "@/components/ui/Button";

export function AdminQuotationChat({ quotations = [] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const sortedQuotes = useMemo(
    () =>
      [...quotations].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      ),
    [quotations]
  );

  const latestQuotation = sortedQuotes[0] || null;
  const [targetQuoteId, setTargetQuoteId] = useState(latestQuotation?.id || "");

  // Weave sent quotations + chat messages together into one chronological conversation timeline
  const timeline = useMemo(() => {
    const events = [];
    for (const q of quotations) {
      events.push({
        id: `quote-event-${q.id}`,
        kind: "quote",
        timestamp: q.created_at,
        quote: q,
      });
      for (const m of q.quotation_messages || []) {
        events.push({
          id: `msg-${m.id}`,
          kind: "message",
          timestamp: m.created_at,
          message: m,
          quotation_number: q.quotation_number,
        });
      }
    }
    return events.sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    );
  }, [quotations]);

  if (!latestQuotation) return null;

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const res = await sendQuotationMessageAction({
      quotationId: targetQuoteId || latestQuotation.id,
      message: text.trim(),
    });
    setSending(false);
    if (!res.ok) return toast.error(res.error || "Failed to send reply.");
    toast.success("Reply sent to buyer.");
    setText("");
    router.refresh();
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183F20]/10 bg-[#F7F7EF]/70 px-6 py-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#245C28]" />
          <h3 className="text-base font-bold text-[#183F20]">
            Quotation &amp; Chat Timeline ({timeline.length})
          </h3>
        </div>
        {sortedQuotes.length > 1 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-stone-500">Reply under:</span>
            <select
              value={targetQuoteId || latestQuotation.id}
              onChange={(e) => setTargetQuoteId(e.target.value)}
              className="rounded-full border border-[#183F20]/15 bg-white px-3 py-1 text-xs font-semibold text-[#183F20] focus:border-[#E2B448] focus:outline-none"
            >
              {sortedQuotes.map((q) => (
                <option key={q.id} value={q.id}>
                  #{q.quotation_number} ({q.status})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="space-y-4 p-6">
        <div className="max-h-96 space-y-3 overflow-y-auto rounded-2xl bg-[#F7F7EF]/60 p-4 text-xs">
          {timeline.map((item) => {
            if (item.kind === "quote") {
              const q = item.quote;
              return (
                <div key={item.id} className="flex justify-center py-1">
                  <div className="flex flex-wrap items-center gap-2.5 rounded-full border border-[#183F20]/15 bg-white px-4 py-1.5 shadow-2xs">
                    <FileText className="h-3.5 w-3.5 text-[#245C28]" />
                    <span className="font-bold text-[#183F20]">
                      Quote #{q.quotation_number} sent ·{" "}
                      {formatCurrency(q.total_amount, q.currency)}
                    </span>
                    <span className="text-stone-400">
                      ({q.incoterm || "FOB"})
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        q.status === "accepted"
                          ? "bg-emerald-100 text-emerald-800"
                          : q.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                </div>
              );
            }

            const m = item.message;
            return (
              <div
                key={item.id}
                className={`flex ${
                  m.sender_role === "admin" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-2xs ${
                    m.sender_role === "admin"
                      ? "rounded-tr-sm bg-[#183F20] text-white"
                      : "rounded-tl-sm border border-[#183F20]/10 bg-white text-[#183F20]"
                  }`}
                >
                  <p
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      m.sender_role === "admin"
                        ? "text-[#E2B448]"
                        : "text-stone-400"
                    }`}
                  >
                    {m.sender_role === "admin"
                      ? "From AVSHDH Organics"
                      : m.sender_name}{" "}
                    · #{item.quotation_number} · {formatDate(m.created_at)}
                  </p>
                  <p className="mt-1 leading-relaxed">{m.message}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Reply to buyer's quotation query..."
            className="flex-1 rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none"
          />
          <Button type="submit" disabled={sending}>
            <Send className="mr-1.5 h-3.5 w-3.5" />
            {sending ? "Sending..." : "Send"}
          </Button>
        </form>
      </div>
    </div>
  );
}
