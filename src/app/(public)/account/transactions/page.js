import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Receipt } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/utils/format";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AccountPageBanner } from "@/components/account/AccountPageBanner";

export const metadata = {
  title: "Transaction History",
};

async function CustomerTransactionsList() {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();

  const { data: payments } = await supabase
    .from("payments")
    .select("*, orders ( id, order_number )")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!payments?.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-[#F7F7EF]/60 px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
          <Receipt className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
          No transactions yet
        </h2>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600 sm:text-sm">
          Your payment receipts and refund statuses will appear here.
        </p>
        <Link
          href="/products#full-range"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28]"
        >
          <span>Browse Our Products</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {payments.map((p) => (
        <div
          key={p.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-all hover:border-[#E2B448]"
        >
          <div className="space-y-1">
            <p className="font-serif text-base font-bold text-[#183F20]">
              Order #{p.orders?.order_number || "—"} ·{" "}
              {formatCurrency(p.amount, p.currency || "INR")}
            </p>
            <p className="text-xs text-stone-500">
              Provider: {p.provider} · Ref:{" "}
              {p.provider_payment_id || p.provider_order_id || "—"} ·{" "}
              {formatDate(p.created_at)}
            </p>
            {p.refund_status ? (
              <p className="text-xs font-medium text-amber-800">
                Refund: {p.refund_status} (
                {formatCurrency(p.refund_amount || 0, p.currency || "INR")})
              </p>
            ) : null}
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              p.status === "captured"
                ? "bg-[#EEF2E6] text-[#183F20]"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {p.status}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AccountTransactionsPage() {
  return (
    <div className="bg-white py-10 sm:py-14">
      <Container className="space-y-8">
        <AccountPageBanner
          badge="Payments"
          title="Transaction History"
          description="View your payment records, statuses, and refund updates."
          icon={Receipt}
        />
        <Suspense fallback={<LoadingState label="Loading transactions..." />}>
          <CustomerTransactionsList />
        </Suspense>
      </Container>
    </div>
  );
}
