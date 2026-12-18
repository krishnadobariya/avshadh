import { Suspense } from "react";
import { getAdminReports } from "@/services/admin.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminReportsClient } from "@/components/admin/AdminReportsClient";

async function AdminReportsLoader() {
  const data = await getAdminReports();
  return (
    <AdminReportsClient
      orders={data.orders}
      products={data.products}
      enquiries={data.enquiries}
      customers={data.customers}
    />
  );
}

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Reports &amp; Analytics</h1>
        <p className="text-sm text-stone-600">
          Sales, product, enquiry, and customer reports generated from live Supabase data.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Generating reports..." />}>
        <AdminReportsLoader />
      </Suspense>
    </div>
  );
}
