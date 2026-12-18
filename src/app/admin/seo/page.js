import { Suspense } from "react";
import { getAdminSeoSettings } from "@/services/admin.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminSeoClient } from "@/components/admin/AdminSeoClient";

async function AdminSeoLoader() {
  const { data } = await getAdminSeoSettings();
  return <AdminSeoClient seoList={data} />;
}

export default function AdminSeoPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">SEO Management</h1>
        <p className="text-sm text-stone-600">
          Manage page titles, meta descriptions, keywords, canonical URLs, OG images, and robots directives.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading SEO settings..." />}>
        <AdminSeoLoader />
      </Suspense>
    </div>
  );
}
