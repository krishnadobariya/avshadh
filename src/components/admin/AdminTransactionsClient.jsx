"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { initiateRefundAction } from "@/actions/payment.actions";
import { formatCurrency, formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateFeedback";

export function AdminTransactionsClient({ transactions = [] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);

  if (!transactions.length) {
    return (
      <EmptyState
        title="No payment transactions yet"
        description="Payment intents, captured transactions, failed attempts, and refunds will appear here."
      />
    );
  }

  async function handleRefund(payment) {
    if (!window.confirm(`Issue refund for ${payment.orders?.order_number || payment.id}?`)) {
      return;
    }
    setBusyId(payment.id);
    const res = await initiateRefundAction({
      paymentId: payment.id,
      amount: payment.amount,
    });
    setBusyId(null);

    if (!res.ok) {
      toast.error(res.error || "Refund failed.");
      return;
    }
    toast.success(res.message);
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-5 py-3">Order / Customer</th>
              <th className="px-5 py-3">Provider &amp; Ref</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {transactions.map((t) => (
              <tr key={t.id}>
                <td className="px-5 py-3">
                  <p className="font-medium text-stone-900">
                    #{t.orders?.order_number || "—"}
                  </p>
                  <p className="text-xs text-stone-500">
                    {t.orders?.customer_name} ({t.orders?.customer_email})
                  </p>
                </td>
                <td className="px-5 py-3 text-xs text-stone-600">
                  <p className="font-medium uppercase">{t.provider}</p>
                  <p>{t.provider_payment_id || t.provider_order_id || "—"}</p>
                  {t.failure_reason ? (
                    <p className="text-red-600">{t.failure_reason}</p>
                  ) : null}
                </td>
                <td className="px-5 py-3 font-semibold text-[#183F20]">
                  {formatCurrency(t.amount, t.currency || "INR")}
                </td>
                <td className="px-5 py-3">
                  <Badge
                    tone={
                      t.status === "captured"
                        ? "emerald"
                        : t.status === "failed"
                        ? "red"
                        : "amber"
                    }
                  >
                    {t.status}
                  </Badge>
                </td>
                <td className="px-5 py-3 text-xs text-stone-500">
                  {formatDate(t.created_at)}
                </td>
                <td className="px-5 py-3 text-right">
                  {t.status === "captured" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === t.id}
                      onClick={() => handleRefund(t)}
                    >
                      {busyId === t.id ? "Refunding..." : "Refund"}
                    </Button>
                  ) : t.refund_id ? (
                    <span className="text-xs text-stone-500">{t.refund_id}</span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
