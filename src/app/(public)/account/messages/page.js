import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, LifeBuoy, MessageSquare } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getUnifiedCustomerChat } from "@/services/chat.service";
import { formatDate } from "@/utils/format";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";

export const metadata = {
  title: "Messages & Chat History",
};

async function MessagesContent() {
  const { user } = await requireAuth("/login?next=/account/messages");
  const { timeline } = await getUnifiedCustomerChat({
    email: user.email || "",
    userId: user.id,
  });

  if (!timeline.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-[#F7F7EF]/60 px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
          <MessageSquare className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
          No messages yet
        </h2>
        <p className="mt-1.5 max-w-md text-xs text-stone-600 sm:text-sm">
          Your order support chats and quotation discussions with AVSHDH Organics
          will appear here in one timeline.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-[#183F20]/10 bg-[#F7F7EF]/70 p-6 shadow-xs sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#183F20]/10 pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#183F20]/70">
          All Orders &amp; Quotations Conversation ({timeline.length})
        </p>
        <div className="flex gap-2">
          <Link
            href="/account/orders"
            className="rounded-full border border-[#183F20]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#183F20] hover:bg-[#183F20] hover:text-white"
          >
            My Orders
          </Link>
          <Link
            href="/wholesale/quotations"
            className="rounded-full border border-[#183F20]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#183F20] hover:bg-[#183F20] hover:text-white"
          >
            My Quotations
          </Link>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        {timeline.map((item) => {
          if (item.source === "quote_event") {
            return (
              <div key={item.id} className="flex justify-center py-1">
                <Link
                  href="/wholesale/quotations"
                  className="inline-flex items-center gap-2 rounded-full border border-[#183F20]/15 bg-white px-4 py-1.5 text-xs font-bold text-[#183F20] shadow-2xs hover:border-[#183F20]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#245C28]" />
                  {item.message}
                </Link>
              </div>
            );
          }

          const isCustomer = item.senderRole === "customer";
          return (
            <div
              key={item.id}
              className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-2xs ${
                  isCustomer
                    ? "rounded-tr-sm border border-[#183F20]/10 bg-white text-[#183F20]"
                    : "rounded-tl-sm bg-[#183F20] text-white"
                }`}
              >
                <p
                  className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${
                    isCustomer ? "text-stone-400" : "text-[#E2B448]"
                  }`}
                >
                  {item.source === "support" ? (
                    <LifeBuoy className="h-3 w-3" />
                  ) : (
                    <FileText className="h-3 w-3" />
                  )}
                  {isCustomer ? "You" : "From AVSHDH Organics"} · {item.refLabel}{" "}
                  · {formatDate(item.timestamp)}
                </p>
                <p className="mt-1 leading-relaxed">{item.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AccountMessagesPage() {
  return (
    <div className="bg-white py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#183F20] p-7 text-white shadow-lg sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E2B448]/15 blur-3xl"
          />
          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B448]">
                <MessageSquare className="h-3 w-3" />
                Unified Inbox
              </span>
              <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Messages &amp; Chat History
              </h1>
              <p className="mt-1 text-xs text-[#F7F7EF]/80 sm:text-sm">
                All your order support conversations and quotation discussions in
                one place.
              </p>
            </div>

            <Link
              href="/account"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#183F20] sm:self-center"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Account
            </Link>
          </div>
        </div>

        <Suspense fallback={<LoadingState label="Loading chat history..." />}>
          <MessagesContent />
        </Suspense>
      </Container>
    </div>
  );
}
