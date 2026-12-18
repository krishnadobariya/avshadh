import { Suspense } from "react";
import { getAdminOrders } from "@/services/admin.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

async function AdminOrdersContent() {
  const { data } = await getAdminOrders();
  return <AdminOrdersClient orders={data} />;
}

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Order Management</h1>
        <p className="text-sm text-stone-600">
          Manage retail B2C and wholesale B2B orders, payment statuses, and shipment tracking.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading orders..." />}>
        <AdminOrdersContent />
      </Suspense>
    </div>
  );
}
