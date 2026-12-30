import { Suspense } from "react";
import { connection } from "next/server";
import { Search } from "lucide-react";
import { getAdminSeoSettings } from "@/services/admin.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminSeoClient } from "@/components/admin/AdminSeoClient";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

async function AdminSeoLoader() {
  await connection();
  const { data } = await getAdminSeoSettings();
  return <AdminSeoClient seoList={data} />;
}

export default function AdminSeoPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Search & Meta"
        title="SEO Management"
        description="Manage page titles, meta descriptions, keywords, canonical URLs, OG images, and robots directives."
        icon={Search}
      />
      <Suspense fallback={<LoadingState label="Loading SEO settings..." />}>
        <AdminSeoLoader />
      </Suspense>
    </div>
  );
}
