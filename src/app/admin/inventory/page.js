import { Suspense } from "react";
import { getAdminInventory } from "@/services/admin.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

async function AdminInventoryContent() {
  const { stock, movements, products } = await getAdminInventory();
  return (
    <AdminInventoryClient
      stock={stock}
      movements={movements}
      products={products}
    />
  );
}

export default function AdminInventoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Inventory Management</h1>
        <p className="text-sm text-stone-600">
          Track current stock, low-stock alerts, stock adjustments, and movement history.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading inventory..." />}>
        <AdminInventoryContent />
      </Suspense>
    </div>
  );
}
