import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/utils/format";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AccountPageBanner } from "@/components/account/AccountPageBanner";

export const metadata = {
  title: "My Orders",
};

async function OrderHistoryContent() {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!orders?.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-[#F7F7EF]/60 px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
          <Package className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
          No orders yet
        </h2>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600 sm:text-sm">
          Your retail orders and shipment tracking details will appear here once you place an order.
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
      {orders.map((order) => (
        <div
          key={order.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-all hover:border-[#E2B448]"
        >
          <div className="space-y-1">
            <p className="font-serif text-base font-bold text-[#183F20]">
              Order #{order.order_number}
            </p>
            <p className="text-xs text-stone-500 sm:text-sm">
              Placed on {formatDate(order.created_at)} · Total:{" "}
              <strong className="text-[#183F20]">
                {formatCurrency(order.total_amount, order.currency || "INR")}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[#EEF2E6] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#183F20]">
              {order.status}
            </span>
            <Link
              href={`/orders/${order.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#183F20]/20 bg-[#F7F7EF] px-4 py-2 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
            >
              Track Order
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AccountOrdersPage() {
  return (
    <div className="bg-white py-10 sm:py-14">
      <Container className="space-y-8">
        <AccountPageBanner
          badge="Order History"
          title="My Orders & Tracking"
          description="View past orders, payment status, and live shipment updates."
          icon={Package}
        />
        <Suspense fallback={<LoadingState label="Loading your orders..." />}>
          <OrderHistoryContent />
        </Suspense>
      </Container>
    </div>
  );
}
