import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Clock,
  Globe,
  IndianRupee,
  Package,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Sparkles,
  Users,
} from "lucide-react";
import { getAdminDashboardStats } from "@/services/admin.service";
import { formatCurrency } from "@/utils/format";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";

const QUICK_SHORTCUTS = [
  {
    href: "/admin/reports",
    title: "Reports & Analytics",
    subtitle: "Sales & channel breakdown",
    icon: BarChart3,
  },
  {
    href: "/admin/transactions",
    title: "Transactions",
    subtitle: "Razorpay & payment logs",
    icon: Receipt,
  },
  {
    href: "/admin/orders",
    title: "Order Management",
    subtitle: "Track B2C & B2B fulfillment",
    icon: ShoppingCart,
  },
  {
    href: "/admin/seo",
    title: "SEO & Metadata",
    subtitle: "Search titles & tags",
    icon: Search,
  },
];

async function AdminOverviewMetrics() {
  await connection();
  const { isConfigured, stats } = await getAdminDashboardStats();

  if (!isConfigured || !stats) {
    return (
      <EmptyState
        title="Supabase not configured"
        description="Add your Supabase keys to .env.local and run migrations to view live dashboard metrics."
      />
    );
  }

  const metricCards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      href: "/admin/products",
      icon: Package,
      note: "Active catalog items",
    },
    {
      label: "Total Customers",
      value: stats.totalCustomers,
      href: "/admin/customers",
      icon: Users,
      note: "Registered accounts",
    },
    {
      label: "Total B2C Orders",
      value: stats.totalB2cOrders,
      href: "/admin/orders",
      icon: ShoppingCart,
      note: "Retail orders placed",
    },
    {
      label: "Pending Orders",
      value: stats.pendingOrders,
      href: "/admin/orders",
      icon: Clock,
      note: "Awaiting fulfillment",
    },
    {
      label: "Total B2B Enquiries",
      value: stats.totalEnquiries,
      href: "/admin/enquiries",
      icon: Globe,
      note: "Domestic & export quotes",
    },
    {
      label: "New Enquiries",
      value: stats.newEnquiries,
      href: "/admin/enquiries",
      icon: Sparkles,
      note: "Needs team response",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Hero + Featured Revenue Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl bg-[#183F20] p-7 text-white shadow-lg sm:p-8 lg:col-span-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E2B448]/15 blur-3xl"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B448]">
              Live Operations
            </span>
            <h1 className="mt-3 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
              AVSHDH Admin Dashboard
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[#F7F7EF]/80 sm:text-sm">
              Monitor retail orders, global export enquiries, product catalog, and customer activity in real time.
            </p>
          </div>

          <div className="relative flex flex-wrap gap-3">
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] shadow-xs transition-colors hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New Product
            </Link>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#183F20]"
            >
              View Export Enquiries
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Featured Revenue Card */}
        <Link
          href="/admin/reports"
          className="group flex flex-col justify-between rounded-3xl border border-[#C6A64B]/40 bg-white p-7 shadow-sm transition-all hover:border-[#E2B448] hover:shadow-md lg:col-span-4"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#245C28]">
                Total Revenue
              </p>
              <p className="mt-3 font-serif text-3xl font-bold text-[#183F20] sm:text-4xl">
                {formatCurrency(stats.revenue, "INR")}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20] transition-colors group-hover:bg-[#183F20] group-hover:text-[#E2B448]">
              <IndianRupee className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 text-xs font-semibold text-[#183F20]">
            <span>View Revenue Reports</span>
            <ArrowRight className="h-4 w-4 text-[#C6A64B] transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      </div>

      {/* Balanced 3x2 Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs transition-all hover:border-[#E2B448] hover:shadow-md"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  {card.label}
                </p>
                <p className="mt-1.5 font-serif text-3xl font-bold text-[#183F20]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-stone-500">{card.note}</p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20] transition-colors group-hover:bg-[#183F20] group-hover:text-[#E2B448]">
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Management Shortcuts */}
      <div className="space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#183F20]">
          Quick Management
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3.5 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs transition-all hover:border-[#E2B448] hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F7EF] text-[#183F20] transition-colors group-hover:bg-[#183F20] group-hover:text-[#E2B448]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#183F20]">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading admin metrics..." />}>
      <AdminOverviewMetrics />
    </Suspense>
  );
}
