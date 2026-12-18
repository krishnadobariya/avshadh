import { Suspense } from "react";
import { getAdminTransactions } from "@/actions/payment.actions";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminTransactionsClient } from "@/components/admin/AdminTransactionsClient";

async function AdminTransactionsLoader() {
  const transactions = await getAdminTransactions();
  return <AdminTransactionsClient transactions={transactions} />;
}

export default function AdminTransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Transaction History</h1>
        <p className="text-sm text-stone-600">
          Track Razorpay &amp; B2B payment statuses, failed attempts, and issue refunds.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading transactions..." />}>
        <AdminTransactionsLoader />
      </Suspense>
    </div>
  );
}
