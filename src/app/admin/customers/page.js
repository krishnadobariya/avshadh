import { Suspense } from "react";
import { connection } from "next/server";
import { Users } from "lucide-react";
import { getAdminCustomers } from "@/services/admin.service";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminCustomersClient } from "@/components/admin/AdminCustomersClient";

async function AdminCustomersList() {
  await connection();
  const { data: customers } = await getAdminCustomers();

  if (!customers.length) {
    return (
      <EmptyState
        title="No customers registered yet"
        description="Retail customers and wholesale buyers will appear here once they register."
      />
    );
  }

  return <AdminCustomersClient customers={customers} />;
}

export default function AdminCustomersPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Accounts"
        title="Customer Management"
        description="View retail customers, B2B wholesale buyer accounts, and global chat history."
        icon={Users}
      />
      <Suspense fallback={<LoadingState label="Loading customers..." />}>
        <AdminCustomersList />
      </Suspense>
    </div>
  );
}
