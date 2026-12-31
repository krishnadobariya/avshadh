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
    return <AdminSupportClient tickets={[]} contactMessages={[]} />;
  }

  const [ticketsRes, contactRes] = await Promise.all([
    admin
      .from("order_support_tickets")
      .select("*")
      .order("created_at", { ascending: false }),
    admin
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  if (ticketsRes.error) {
    const tableMissing =
      ticketsRes.error.code === "42P01" ||
      ticketsRes.error.code === "PGRST205" ||
      String(ticketsRes.error.message || "").includes("does not exist");
    return (
      <AdminSupportClient
        tickets={[]}
        contactMessages={contactRes.data || []}
        tableMissing={tableMissing}
      />
    );
  }

  return (
    <AdminSupportClient
      tickets={ticketsRes.data || []}
      contactMessages={contactRes.data || []}
    />
  );
}

export default function AdminSupportPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Helpdesk"
        title="Support & Contact Messages"
        description="Respond to customer order support tickets and view Get In Touch contact submissions."
        icon={LifeBuoy}
      />
      <Suspense fallback={<LoadingState label="Loading support tickets..." />}>
        <AdminSupportLoader />
      </Suspense>
    </div>
  );
}
