import { Suspense } from "react";
import { connection } from "next/server";
import { ShoppingCart } from "lucide-react";
import { getAdminOrders } from "@/services/admin.service";
import { getProducts } from "@/services/products.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

async function AdminOrdersContent() {
  await connection();
  const [{ data }, { data: products }] = await Promise.all([
    getAdminOrders(),
    getProducts(),
  ]);
  return <AdminOrdersClient orders={data} products={products || []} />;
}

export default function AdminOrdersPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Fulfillment"
        title="Order Management"
        description="Manage retail B2C and wholesale B2B orders, payment statuses, and shipment tracking."
        icon={ShoppingCart}
      />
      <Suspense fallback={<LoadingState label="Loading orders..." />}>
        <AdminOrdersContent />
      </Suspense>
    </div>
  );
}
