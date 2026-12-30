import { Suspense } from "react";
import { connection } from "next/server";
import { Truck } from "lucide-react";
import { getShippingConfig } from "@/services/shipping.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminShippingClient } from "@/components/admin/AdminShippingClient";

async function AdminShippingLoader() {
  await connection();
  const config = await getShippingConfig();
  return <AdminShippingClient initialConfig={config} />;
}

export default function AdminShippingPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Logistics"
        title="Shipping Charges"
        description="Configure domestic retail shipping fees and optional free-shipping thresholds."
        icon={Truck}
      />
      <Suspense fallback={<LoadingState label="Loading shipping settings..." />}>
        <AdminShippingLoader />
      </Suspense>
    </div>
  );
}
