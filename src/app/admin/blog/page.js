import { Suspense } from "react";
import { connection } from "next/server";
import { BookOpen } from "lucide-react";
import { getAdminBlogPosts } from "@/services/blog.service";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminBlogClient } from "@/components/admin/AdminBlogClient";

async function AdminBlogLoader() {
  await connection();
  const { posts, isConfigured, tableMissing, errorMessage } =
    await getAdminBlogPosts();
  return (
    <AdminBlogClient
      posts={posts}
      isConfigured={isConfigured}
      tableMissing={tableMissing}
      errorMessage={errorMessage}
    />
  );
}

export default function AdminBlogPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Editorial"
        title="Blog Management"
        description="Publish product guides, clean-label awareness articles, and export insights to /blog."
        icon={BookOpen}
      />
      <Suspense fallback={<LoadingState label="Loading blog posts..." />}>
        <AdminBlogLoader />
      </Suspense>
    </div>
  );
}
