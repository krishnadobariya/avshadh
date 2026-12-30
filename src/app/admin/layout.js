import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, USER_ROLES } from "@/lib/auth";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminNotifications } from "@/components/admin/AdminNotifications";

export const metadata = {
  title: "Admin Portal",
};

async function AdminAuthGuard({ children }) {
  const { user, profile, isConfigured } = await getCurrentUser();
  if (!isConfigured || !user || profile?.role !== USER_ROLES.ADMIN) {
    redirect("/admin-login");
  }
  return (
    <>
      <AdminNotifications />
      {children}
    </>
  );
}

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7EF]/60 lg:flex-row">
      <AdminSidebar />
      <div className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <Suspense fallback={<LoadingState label="Verifying admin session..." />}>
          <AdminAuthGuard>{children}</AdminAuthGuard>
        </Suspense>
      </div>
    </div>
  );
}
