import { Suspense } from "react";
import Link from "next/link";
import { getAdminDashboardStats } from "@/services/admin.service";
import { formatCurrency } from "@/utils/format";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";

async function AdminOverviewMetrics() {
  const { isConfigured, stats } = await getAdminDashboardStats();

  if (!isConfigured || !stats) {
    return (
      <EmptyState
        title="Supabase not configured"
        description="Add your Supabase keys to .env.local and run migrations to view live dashboard metrics."
      />
    );
  }

  const cards = [
    { label: "Total Products", value: stats.totalProducts, href: "/admin/products" },
    { label: "Total Customers", value: stats.totalCustomers, href: "/admin/customers" },
    { label: "Total B2B Enquiries", value: stats.totalEnquiries, href: "/admin/enquiries" },
    { label: "New Enquiries", value: stats.newEnquiries, href: "/admin/enquiries" },
    { label: "Total B2C Orders", value: stats.totalB2cOrders, href: "/admin/orders" },
    { label: "Pending Orders", value: stats.pendingOrders, href: "/admin/orders" },
    { label: "Total Revenue", value: formatCurrency(stats.revenue, "INR"), href: "/admin/reports" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Link key={card.label} href={card.href}>
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-bold text-[#183F20]">{card.value}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#183F20]">Admin Dashboard</h1>
        <p className="text-sm text-stone-600">
          Live operational overview across retail B2C, wholesale B2B, inventory, and content.
        </p>
      </div>
      <Suspense fallback={<LoadingState label="Loading admin metrics..." />}>
        <AdminOverviewMetrics />
      </Suspense>
    </div>
  );
}
