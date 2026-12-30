import { Suspense } from "react";
import { connection } from "next/server";
import { LifeBuoy } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminSupportClient } from "@/components/admin/AdminSupportClient";

async function AdminSupportLoader() {
  await connection();
  const admin = createAdminClient();
  if (!admin) {
    return <AdminSupportClient tickets={[]} />;
  }

  const { data, error } = await admin
    .from("order_support_tickets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    const tableMissing =
      error.code === "42P01" ||
      error.code === "PGRST205" ||
      String(error.message || "").includes("does not exist");
    return <AdminSupportClient tickets={[]} tableMissing={tableMissing} />;
  }

  return <AdminSupportClient tickets={data || []} />;
}

export default function AdminSupportPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Helpdesk"
        title="Order Support"
        description="Respond to customer questions, delivery issues, and order support tickets."
        icon={LifeBuoy}
      />
      <Suspense fallback={<LoadingState label="Loading support tickets..." />}>
        <AdminSupportLoader />
      </Suspense>
    </div>
  );
}
