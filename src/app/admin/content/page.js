import { Suspense } from "react";
import { getAdminContent } from "@/services/admin.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminContentClient } from "@/components/admin/AdminContentClient";

async function AdminContentLoader() {
  const { pages, testimonials } = await getAdminContent();
  return <AdminContentClient pages={pages} testimonials={testimonials} />;
}

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Content Management</h1>
        <p className="text-sm text-stone-600">
          Manage homepage, about us, quality information, testimonials, and contact details.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading content..." />}>
        <AdminContentLoader />
      </Suspense>
    </div>
  );
}
