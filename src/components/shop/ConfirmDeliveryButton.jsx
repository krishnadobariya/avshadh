"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { confirmDeliveryAction } from "@/actions/customer.actions";
import { Button } from "@/components/ui/Button";

export function ConfirmDeliveryButton({ orderId }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    setBusy(true);
    const res = await confirmDeliveryAction(orderId);
    setBusy(false);

    if (!res.ok) {
      toast.error(res.error || "Could not confirm delivery.");
      return;
    }

    toast.success(res.message);
    router.refresh();
  }

  return (
    <Button size="sm" onClick={handleConfirm} disabled={busy}>
      <CheckCircle2 className="h-4 w-4" />
      {busy ? "Confirming..." : "Confirm Delivery Received"}
    </Button>
  );
}
