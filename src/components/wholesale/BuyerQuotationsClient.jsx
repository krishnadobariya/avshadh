"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  convertQuotationToOrderAction,
  respondToQuotationAction,
} from "@/actions/wholesale.actions";
import { formatCurrency, formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateFeedback";

export function BuyerQuotationsClient({ quotations = [] }) {
  const router = useRouter();
  const [notesMap, setNotesMap] = useState({});
  const [busyId, setBusyId] = useState(null);

  if (!quotations.length) {
    return (
      <EmptyState
        title="No quotations yet"
        description="Once an administrator prepares a quote for your enquiry, you can review, negotiate, accept, and convert it to a bulk order here."
        action={
          <Link href="/wholesale#quote-form">
            <Button>Request a Quote</Button>
          </Link>
        }
      />
    );
  }

  async function handleRespond(quotationId, status) {
    setBusyId(quotationId);
    const res = await respondToQuotationAction({
      quotationId,
      status,
      buyerNotes: notesMap[quotationId] || "",
    });
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error || "Failed to update quotation.");
      return;
    }
    toast.success(res.message);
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

  return (
    <div className="space-y-4">
      {quotations.map((q) => (
        <Card key={q.id}>
          <CardContent className="space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#183F20]">
                  Quotation #{q.quotation_number}
                </h3>
                <p className="text-sm text-stone-500">
                  Incoterm: {q.incoterm || "FOB"} · Valid until:{" "}
                  {q.valid_until ? formatDate(q.valid_until) : "On confirmation"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-[#183F20]">
                  {formatCurrency(q.total_amount, q.currency || "USD")}
                </span>
                <Badge tone={q.status === "accepted" ? "emerald" : "amber"}>
                  {q.status}
                </Badge>
              </div>
            </div>

            {q.quotation_items?.length ? (
              <div className="rounded-lg bg-[#F7F7EF] p-3 text-sm">
                {q.quotation_items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.description} ({item.quantity} {item.unit})
                    </span>
                    <span className="font-medium">
                      {formatCurrency(item.unit_price, q.currency || "USD")} / {item.unit}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {q.notes ? (
              <p className="text-sm text-stone-600">
                <strong>Admin Notes:</strong> {q.notes}
              </p>
            ) : null}

            {q.status === "sent" ? (
              <div className="space-y-3 border-t border-stone-100 pt-3">
                <input
                  value={notesMap[q.id] || ""}
                  onChange={(e) =>
                    setNotesMap({ ...notesMap, [q.id]: e.target.value })
                  }
                  placeholder="Optional negotiation note or counter-offer..."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    disabled={busyId === q.id}
                    onClick={() => handleRespond(q.id, "accepted")}
                  >
                    Accept Quotation
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === q.id}
                    onClick={() => handleRespond(q.id, "sent")}
                  >
                    Send Negotiation Note
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busyId === q.id}
                    onClick={() => handleRespond(q.id, "rejected")}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ) : null}

            {q.status === "accepted" ? (
              <div className="border-t border-stone-100 pt-3">
                {q.converted_order_id ? (
                  <Link href={`/orders/${q.converted_order_id}`}>
                    <Button size="sm" variant="outline">
                      View Bulk Order
                    </Button>
                  </Link>
                ) : (
                  <Button
                    size="sm"
                    disabled={busyId === q.id}
                    onClick={() => handleConvert(q.id)}
                  >
                    Convert to Bulk Order
                  </Button>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
