import { Suspense } from "react";
import { connection } from "next/server";
import { Receipt } from "lucide-react";
import { getAdminTransactions } from "@/actions/payment.actions";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminTransactionsClient } from "@/components/admin/AdminTransactionsClient";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

async function AdminTransactionsLoader() {
  await connection();
  const transactions = await getAdminTransactions();
  return <AdminTransactionsClient transactions={transactions} />;
}

export default function AdminTransactionsPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Payments"
        title="Transaction History"
        description="Track Razorpay & B2B payment statuses, failed attempts, and issue refunds."
        icon={Receipt}
      />
      <Suspense fallback={<LoadingState label="Loading transactions..." />}>
        <AdminTransactionsLoader />
      </Suspense>
    </div>
  );
}
