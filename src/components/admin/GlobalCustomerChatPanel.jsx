"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, LifeBuoy, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { replyOrderSupportAction } from "@/actions/support.actions";
import { sendQuotationMessageAction } from "@/actions/wholesale.actions";
import { formatDate } from "@/utils/format";
import { Button } from "@/components/ui/Button";

export function GlobalCustomerChatPanel({
  customerEmail = "",
  userId = null,
  fullHeight = false,
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [chatData, setChatData] = useState({
    timeline: [],
    latestTicketId: null,
    latestTicketStatus: "in_progress",
    latestQuotationId: null,
  });
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const loadChat = useCallback(async () => {
    if (!customerEmail && !userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (customerEmail) params.set("email", customerEmail);
      if (userId) params.set("userId", userId);
      const res = await fetch(`/api/admin/customer-chat?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setChatData(data);
      }
    } catch {
      // Ignore fetch errors
    } finally {
      setLoading(false);
    }
  }, [customerEmail, userId]);

  useEffect(() => {
    const timer = setTimeout(loadChat, 0);
    return () => clearTimeout(timer);
  }, [loadChat]);

  async function handleSendReply(e) {
    e.preventDefault();
    if (!replyText.trim()) return;

    setSending(true);
    let res;
    if (chatData.latestQuotationId) {
      res = await sendQuotationMessageAction({
        quotationId: chatData.latestQuotationId,
        message: replyText.trim(),
      });
    } else if (chatData.latestTicketId) {
      res = await replyOrderSupportAction({
        ticketId: chatData.latestTicketId,
        status: chatData.latestTicketStatus || "in_progress",
        adminReply: replyText.trim(),
      });
    } else {
      setSending(false);
      toast.error("No active support ticket or quotation thread to reply to.");
      return;
    }

    setSending(false);
    if (!res.ok) {
      toast.error(res.error || "Failed to send message.");
      return;
    }

    toast.success("Message sent to customer.");
    setReplyText("");
    await loadChat();
    router.refresh();
  }

  const canReply = Boolean(
    chatData.latestQuotationId || chatData.latestTicketId
  );

  return (
    <div
      className={
        fullHeight
          ? "flex h-full flex-col bg-white"
          : "space-y-3 rounded-2xl border border-[#183F20]/10 bg-white p-4"
      }
    >
      <div
        className={`flex items-center justify-between gap-2 ${
          fullHeight
            ? "border-b border-[#183F20]/10 bg-[#F7F7EF]/60 px-6 py-3"
            : ""
        }`}
      >
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#183F20]/70">
          <MessageSquare className="h-3.5 w-3.5 text-[#245C28]" />
          Global Customer Chat ({chatData.timeline.length})
        </p>
        <span className="text-[10px] font-medium text-stone-400">
          Orders + Quotations merged
        </span>
      </div>

      {loading ? (
        <p
          className={`py-6 text-center text-xs text-stone-400 ${
            fullHeight ? "flex-1" : ""
          }`}
        >
          Loading chat history...
        </p>
      ) : chatData.timeline.length === 0 ? (
        <p
          className={`rounded-xl bg-[#F7F7EF]/60 px-4 py-5 text-center text-xs text-stone-500 ${
            fullHeight ? "m-5 flex-1" : ""
          }`}
        >
          No support or quotation chat history with this customer yet.
        </p>
      ) : (
        <div
          className={`space-y-2.5 overflow-y-auto bg-[#F7F7EF]/60 text-xs ${
            fullHeight ? "flex-1 p-5" : "max-h-64 rounded-xl p-3"
          }`}
        >
          {chatData.timeline.map((item) => {
            if (item.source === "quote_event") {
              return (
                <div key={item.id} className="flex justify-center py-0.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#183F20]/15 bg-white px-3 py-1 text-[10px] font-bold text-[#183F20]">
                    <FileText className="h-3 w-3 text-[#245C28]" />
                    {item.message}
                  </span>
                </div>
              );
            }

            const isAdmin = item.senderRole === "admin";
            return (
              <div
                key={item.id}
                className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 shadow-2xs ${
                    isAdmin
                      ? "rounded-tr-sm bg-[#183F20] text-white"
                      : "rounded-tl-sm border border-[#183F20]/10 bg-white text-[#183F20]"
                  }`}
                >
                  <p
                    className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                      isAdmin ? "text-[#E2B448]" : "text-stone-400"
                    }`}
                  >
                    {item.source === "support" ? (
                      <LifeBuoy className="h-2.5 w-2.5" />
                    ) : (
                      <FileText className="h-2.5 w-2.5" />
                    )}
                    {item.senderName} · {item.refLabel} ·{" "}
                    {formatDate(item.timestamp)}
                  </p>
                  <p className="mt-1 leading-relaxed">{item.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {canReply && (
        <form
          onSubmit={handleSendReply}
          className={`flex gap-2 ${
            fullHeight
              ? "border-t border-[#183F20]/10 bg-white p-4"
              : ""
          }`}
        >
          <input
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Reply to customer..."
            className="flex-1 rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 px-4 py-2 text-xs text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none"
          />
          <Button type="submit" size="sm" disabled={sending}>
            <Send className="mr-1 h-3 w-3" />
            {sending ? "..." : "Send"}
          </Button>
        </form>
      )}
    </div>
  );
}
