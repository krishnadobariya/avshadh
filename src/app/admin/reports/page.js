import { Suspense } from "react";
import { connection } from "next/server";
import { BarChart3 } from "lucide-react";
import { getAdminReports } from "@/services/admin.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminReportsClient } from "@/components/admin/AdminReportsClient";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

async function AdminReportsLoader() {
  await connection();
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
    <div className="space-y-8">
      <AdminPageHeader
        badge="Analytics"
        title="Reports & Analytics"
        description="Sales, product, enquiry, and customer reports generated from live Supabase data."
        icon={BarChart3}
      />
      <Suspense fallback={<LoadingState label="Generating reports..." />}>
        <AdminReportsLoader />
      </Suspense>
    </div>
  );
}
