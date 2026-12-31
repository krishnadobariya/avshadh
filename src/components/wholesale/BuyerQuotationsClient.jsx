"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileText,
  MessageSquare,
  Search,
  Send,
  Ship,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  convertQuotationToOrderAction,
  respondToQuotationAction,
  sendQuotationMessageAction,
} from "@/actions/wholesale.actions";
import { formatCurrency, formatDate } from "@/utils/format";
import { Button } from "@/components/ui/Button";

const STATUS_BADGE = {
  sent: "bg-amber-100 text-amber-900",
  accepted: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  converted: "bg-[#183F20] text-[#E2B448]",
};

export function BuyerQuotationsClient({ quotations = [] }) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedGroupKey, setSelectedGroupKey] = useState(null);
  const [noteInput, setNoteInput] = useState("");
  const [chatText, setChatText] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const [busyId, setBusyId] = useState(null);

  // Group quotations by enquiry_id so revised quotes share one unified row & chat timeline
  const enquiryGroups = useMemo(() => {
    const map = new Map();
    for (const q of quotations) {
      const key = q.enquiry_id || q.id;
      if (!map.has(key)) {
        map.set(key, { key, quotes: [] });
      }
      map.get(key).quotes.push(q);
    }

    return [...map.values()]
      .map((group) => {
        const sortedDesc = [...group.quotes].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        const latest = sortedDesc[0];
        return {
          key: group.key,
          quotes: sortedDesc,
          latest,
          quoteCount: sortedDesc.length,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.latest.created_at) - new Date(a.latest.created_at)
      );
  }, [quotations]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiryGroups.filter((group) => {
      const latest = group.latest;
      const matchesStatus =
        statusFilter === "all" || latest.status === statusFilter;
      const itemDesc = (latest.quotation_items || [])
        .map((i) => i.description)
        .join(" ")
        .toLowerCase();
      const anyQuoteNum = group.quotes
        .map((x) => x.quotation_number?.toLowerCase())
        .join(" ");
      const matchesQuery =
        !q ||
        anyQuoteNum.includes(q) ||
        itemDesc.includes(q) ||
        latest.incoterm?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enquiryGroups, statusFilter, query]);

  const activeGroup = useMemo(
    () => enquiryGroups.find((g) => g.key === selectedGroupKey) || null,
    [enquiryGroups, selectedGroupKey]
  );

  const activeQuote = activeGroup?.latest || null;

  const activeTimeline = useMemo(() => {
    if (!activeGroup) return [];
    const events = [];
    for (const q of activeGroup.quotes) {
      events.push({
        id: `quote-${q.id}`,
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
  }, [activeGroup]);

  function openGroup(group) {
    setSelectedGroupKey(group.key);
    setNoteInput("");
    setChatText("");
  }

  async function handleRespond(quotationId, status) {
    setBusyId(quotationId);
    const res = await respondToQuotationAction({
      quotationId,
      status,
      buyerNotes: noteInput.trim(),
    });
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error || "Failed to update quotation.");
      return;
    }
    toast.success(res.message);
    setNoteInput("");
    router.refresh();
  }

  async function handleConvert(quotationId) {
    setBusyId(quotationId);
    const res = await convertQuotationToOrderAction(quotationId);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error || "Failed to create order.");
      return;
    }
    toast.success(res.message);
    router.push(`/orders/${res.data.orderId}`);
  }

  async function handleSendChat(e) {
    e.preventDefault();
    if (!activeQuote || !chatText.trim()) return;
    setSendingChat(true);
    const res = await sendQuotationMessageAction({
      quotationId: activeQuote.id,
      message: chatText.trim(),
    });
    setSendingChat(false);
    if (!res.ok) return toast.error(res.error || "Failed to send message.");
    toast.success("Query sent to AVSHDH Organics.");
    setChatText("");
    router.refresh();
  }

  if (!quotations.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#183F20]/20 bg-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F7EF] text-[#183F20]">
          <FileText className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
          No quotations yet
        </h2>
        <p className="mt-1.5 max-w-md text-xs text-stone-500 sm:text-sm">
          Once our export team prepares a quote for your bulk enquiry, you can
          review, negotiate, accept, and convert it to an order here.
        </p>
        <Link
          href="/wholesale#quote-form"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#245C28]"
        >
          Request a Quote
          <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#183F20]/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: `All Quotes (${enquiryGroups.length})` },
            {
              key: "sent",
              label: `Pending Review (${enquiryGroups.filter((g) => g.latest.status === "sent").length})`,
            },
            {
              key: "accepted",
              label: `Accepted (${enquiryGroups.filter((g) => g.latest.status === "accepted").length})`,
            },
            {
              key: "rejected",
              label: `Rejected (${enquiryGroups.filter((g) => g.latest.status === "rejected").length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                statusFilter === tab.key
                  ? "bg-[#183F20] text-white"
                  : "bg-[#F7F7EF] text-[#183F20]/75 hover:bg-[#183F20]/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#183F20]/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search quote # or product..."
            className="w-full rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 py-2 pr-4 pl-10 text-sm text-[#183F20] placeholder:text-[#183F20]/45 focus:border-[#E2B448] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Grouped Quotations Table View */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#183F20]/20 bg-white p-12 text-center text-sm text-stone-500">
          No quotations match your filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#183F20]/10 bg-[#F7F7EF] text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
              <tr>
                <th className="px-6 py-4">Latest Quotation #</th>
                <th className="px-6 py-4">Product &amp; Quantity</th>
                <th className="px-6 py-4">Terms &amp; Validity</th>
                <th className="px-6 py-4">Total Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183F20]/10">
              {filteredGroups.map((group) => {
                const q = group.latest;
                const firstItem = q.quotation_items?.[0];
                return (
                  <tr
                    key={group.key}
                    onClick={() => openGroup(group)}
                    className="cursor-pointer transition-colors hover:bg-[#F7F7EF]/60"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-sans font-bold tabular-nums text-[#183F20]">
                          #{q.quotation_number}
                        </span>
                        {group.quoteCount > 1 && (
                          <span className="rounded-full bg-[#183F20]/10 px-2 py-0.5 text-[10px] font-bold text-[#183F20]">
                            {group.quoteCount} quotes
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500">
                        Sent {formatDate(q.created_at)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#183F20]">
                        {firstItem
                          ? `${firstItem.description} (${firstItem.quantity} ${firstItem.unit})`
                          : "Bulk Quotation"}
                      </p>
                      {firstItem && (
                        <p className="text-xs text-stone-500">
                          Rate:{" "}
                          {formatCurrency(
                            firstItem.unit_price,
                            q.currency || "USD"
                          )}{" "}
                          / {firstItem.unit}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 text-xs text-stone-600">
                      <p className="font-semibold text-[#183F20]">
                        Incoterm: {q.incoterm || "FOB"}
                      </p>
                      <p className="mt-0.5">
                        Valid:{" "}
                        {q.valid_until
                          ? formatDate(q.valid_until)
                          : "On confirmation"}
                      </p>
                    </td>

                    <td className="px-6 py-4 font-sans text-base font-bold tabular-nums text-[#183F20]">
                      {formatCurrency(q.total_amount, q.currency || "USD")}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                          STATUS_BADGE[q.status] || "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {q.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openGroup(group);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-4 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
                      >
                        Review &amp; Chat
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-Over Unified Quotation & Chat Drawer */}
      {activeQuote && activeGroup && (
        <div
          onClick={() => setSelectedGroupKey(null)}
          className="fixed inset-0 z-[60] flex justify-end bg-black/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#183F20]/10 bg-[#183F20] px-6 py-4 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#E2B448]">
                  Latest Quotation {activeGroup.quoteCount > 1 ? `(${activeGroup.quoteCount} Revisions)` : ""}
                </p>
                <p className="font-sans text-xl font-bold tabular-nums">
                  #{activeQuote.quotation_number}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGroupKey(null)}
                className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 space-y-5 overflow-y-auto bg-[#F7F7EF]/50 p-6">
              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white p-3.5 shadow-2xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Latest Quote
                  </p>
                  <p className="mt-1 font-sans text-lg font-bold tabular-nums text-[#183F20]">
                    {formatCurrency(
                      activeQuote.total_amount,
                      activeQuote.currency || "USD"
                    )}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3.5 shadow-2xs">
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    <Ship className="h-3 w-3" />
                    Incoterm
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#183F20]">
                    {activeQuote.incoterm || "FOB"}
                  </p>
                </div>
                <div className="col-span-2 rounded-2xl bg-white p-3.5 shadow-2xs sm:col-span-1">
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    <Calendar className="h-3 w-3" />
                    Valid Until
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#183F20]">
                    {activeQuote.valid_until
                      ? formatDate(activeQuote.valid_until)
                      : "On confirmation"}
                  </p>
                </div>
              </div>

              {/* Line Items */}
              {activeQuote.quotation_items?.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-[#183F20]/10 bg-white">
                  <div className="border-b border-[#183F20]/10 bg-[#F7F7EF] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
                    Quoted Items
                  </div>
                  <div className="divide-y divide-stone-100 p-4 text-xs">
                    {activeQuote.quotation_items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="font-bold text-[#183F20]">
                            {item.description}
                          </p>
                          <p className="text-stone-500">
                            {item.quantity} {item.unit} ×{" "}
                            {formatCurrency(
                              item.unit_price,
                              activeQuote.currency || "USD"
                            )}{" "}
                            / {item.unit}
                          </p>
                        </div>
                        <span className="font-bold text-[#183F20]">
                          {formatCurrency(
                            item.total_price || item.quantity * item.unit_price,
                            activeQuote.currency || "USD"
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Unified Quotation & Chat Timeline */}
              <div className="space-y-3 rounded-2xl border border-[#183F20]/10 bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
                  Quotation &amp; Chat Timeline ({activeTimeline.length})
                </p>

                <div className="max-h-64 space-y-2.5 overflow-y-auto rounded-xl bg-[#F7F7EF]/60 p-3 text-xs">
                  {activeTimeline.map((item) => {
                    if (item.kind === "quote") {
                      const q = item.quote;
                      return (
                        <div key={item.id} className="flex justify-center py-1">
                          <div className="flex flex-wrap items-center gap-2 rounded-full border border-[#183F20]/15 bg-white px-3.5 py-1 shadow-2xs">
                            <FileText className="h-3 w-3 text-[#245C28]" />
                            <span className="font-bold text-[#183F20]">
                              Quote #{q.quotation_number} ·{" "}
                              {formatCurrency(q.total_amount, q.currency || "USD")}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                STATUS_BADGE[q.status] ||
                                "bg-stone-100 text-stone-700"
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
                          m.sender_role === "buyer"
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2 ${
                            m.sender_role === "buyer"
                              ? "rounded-tr-sm border border-[#183F20]/10 bg-white text-[#183F20]"
                              : "rounded-tl-sm bg-[#183F20] text-white"
                          }`}
                        >
                          <p
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              m.sender_role === "buyer"
                                ? "text-stone-400"
                                : "text-[#E2B448]"
                            }`}
                          >
                            {m.sender_role === "buyer"
                              ? "You"
                              : "From AVSHDH Organics"}{" "}
                            · #{item.quotation_number} ·{" "}
                            {formatDate(m.created_at)}
                          </p>
                          <p className="mt-1 leading-relaxed">{m.message}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSendChat} className="flex gap-2 pt-1">
                  <input
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder="Ask a question about this quote..."
                    className="flex-1 rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 px-4 py-2 text-xs text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none"
                  />
                  <Button type="submit" size="sm" disabled={sendingChat}>
                    <Send className="mr-1 h-3.5 w-3.5" />
                    {sendingChat ? "Sending..." : "Send"}
                  </Button>
                </form>
              </div>
            </div>

            {/* Drawer Actions Footer */}
            <div className="border-t border-[#183F20]/10 bg-white p-5">
              {activeQuote.status === "sent" && (
                <div className="space-y-3">
                  <input
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Optional negotiation note or counter-offer..."
                    className="w-full rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 focus:border-[#E2B448] focus:bg-white focus:outline-none"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      disabled={busyId === activeQuote.id}
                      onClick={() => handleRespond(activeQuote.id, "accepted")}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#183F20] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#245C28] disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#E2B448]" />
                      Accept Quote
                    </button>
                    <button
                      type="button"
                      disabled={busyId === activeQuote.id}
                      onClick={() => handleRespond(activeQuote.id, "sent")}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#183F20]/20 bg-[#F7F7EF] px-4 py-2.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20]/10 disabled:opacity-60"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Send Note
                    </button>
                    <button
                      type="button"
                      disabled={busyId === activeQuote.id}
                      onClick={() => handleRespond(activeQuote.id, "rejected")}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              )}

              {activeQuote.status === "accepted" && (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-[#183F20]">
                    Quotation accepted! Ready to place your bulk order.
                  </p>
                  {activeQuote.converted_order_id ? (
                    <Link href={`/orders/${activeQuote.converted_order_id}`}>
                      <Button size="sm" variant="outline">
                        View Bulk Order
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      size="sm"
                      disabled={busyId === activeQuote.id}
                      onClick={() => handleConvert(activeQuote.id)}
                    >
                      Convert to Bulk Order
                    </Button>
                  )}
                </div>
              )}

              {activeQuote.status === "rejected" && (
                <p className="text-xs font-medium text-stone-500">
                  This quotation was declined. Submit a new quote request if
                  requirements change.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
