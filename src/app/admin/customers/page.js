import { Suspense } from "react";
import { getAdminCustomers } from "@/services/admin.service";
import { formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";

async function AdminCustomersList() {
  const { data: customers } = await getAdminCustomers();

  if (!customers.length) {
    return (
      <EmptyState
        title="No customers registered yet"
        description="Retail customers and wholesale buyers will appear here once they register."
      />
    );
  }

  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-5 py-3">Name / Company</th>
              <th className="px-5 py-3">Email &amp; Phone</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Country</th>
              <th className="px-5 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3">
                  <p className="font-medium text-stone-900">{c.full_name || "—"}</p>
                  {c.company_name ? (
                    <p className="text-xs text-stone-500">
                      {c.company_name} {c.business_type ? `(${c.business_type})` : ""}
                    </p>
                  ) : null}
                </td>
                <td className="px-5 py-3 text-stone-600">
                  <p>{c.email}</p>
                  <p className="text-xs">{c.phone || "—"}</p>
                </td>
                <td className="px-5 py-3">
                  <Badge tone={c.role === "b2b_buyer" ? "amber" : "emerald"}>
                    {c.role === "b2b_buyer" ? "Wholesale Buyer" : "Retail Customer"}
                  </Badge>
                </td>
                <td className="px-5 py-3 text-stone-600">{c.country || "India"}</td>
                <td className="px-5 py-3 text-stone-500">{formatDate(c.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Customer Management</h1>
        <p className="text-sm text-stone-600">
          View retail customers, B2B wholesale buyer accounts, and contact details.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading customers..." />}>
        <AdminCustomersList />
      </Suspense>
    </div>
  );
}
