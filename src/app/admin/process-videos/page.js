import { Suspense } from "react";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminProcessVideosClient } from "@/components/admin/AdminProcessVideosClient";
import {
  getAllProcessVideosAdmin,
  getProcessCategories,
} from "@/services/process.service";

async function AdminProcessVideosContent() {
  const [videosRes, categoriesRes] = await Promise.all([
    getAllProcessVideosAdmin(),
    getProcessCategories(),
  ]);

  return (
    <AdminProcessVideosClient
      videos={videosRes.data}
      categories={categoriesRes.data}
    />
  );
}

export default function AdminProcessVideosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Process Videos</h1>
        <p className="text-sm text-stone-600">
          Upload company footage or add YouTube/Vimeo links for DDGS and vegetable powder stages.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading process videos..." />}>
        <AdminProcessVideosContent />
      </Suspense>
    </div>
  );
}
