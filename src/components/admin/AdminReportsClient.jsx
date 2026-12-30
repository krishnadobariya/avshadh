"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Globe,
  IndianRupee,
  Package,
  TrendingUp,
  Users,
} from "lucide-react";
import { formatCurrency } from "@/utils/format";

export function AdminReportsClient({
  orders = [],
  products = [],
  enquiries = [],
  customers = [],
}) {
  const b2cOrders = orders.filter((o) => o.order_channel === "b2c");
  const b2bOrders = orders.filter((o) => o.order_channel === "b2b");

  const b2cRevenue = b2cOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
  const b2bRevenue = b2bOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
  const totalRevenue = b2cRevenue + b2bRevenue;

  const chartData = [
    { name: "B2C Retail", orders: b2cOrders.length, revenue: b2cRevenue },
    { name: "B2B Wholesale", orders: b2bOrders.length, revenue: b2bRevenue },
  ];

  const publishedProducts = products.filter((p) => p.is_published).length;
  const draftProducts = Math.max(0, products.length - publishedProducts);
  const publishRate = products.length
    ? Math.round((publishedProducts / products.length) * 100)
    : 0;

  const retailCustomers = customers.filter((c) => c.role === "customer").length;
  const wholesaleBuyers = customers.filter((c) => c.role === "b2b_buyer").length;
  const exportEnquiries = enquiries.filter(
    (e) => e.enquiry_type === "international_export"
  ).length;
  const domesticEnquiries = Math.max(0, enquiries.length - exportEnquiries);

  const kpis = [
    {
      label: "Total Sales Revenue",
      value: formatCurrency(totalRevenue, "INR"),
      sub: `${orders.length} total orders`,
      pill: "B2C + B2B",
      icon: IndianRupee,
      href: "/admin/orders",
    },
    {
      label: "Product Catalog",
      value: `${publishedProducts} / ${products.length}`,
      sub: `${draftProducts} unpublished drafts`,
      pill: `${publishRate}% Live`,
      icon: Package,
      href: "/admin/products",
    },
    {
      label: "Export & Bulk Leads",
      value: String(enquiries.length),
      sub: `${exportEnquiries} international · ${domesticEnquiries} domestic`,
      pill: "Global Desk",
      icon: Globe,
      href: "/admin/enquiries",
    },
    {
      label: "Registered Accounts",
      value: String(customers.length),
      sub: `${retailCustomers} retail · ${wholesaleBuyers} B2B buyers`,
      pill: "Customers",
      icon: Users,
      href: "/admin/customers",
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-3xl border border-[#183F20]/10 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#183F20]/25 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F7F7EF] text-[#183F20] transition-colors group-hover:bg-[#183F20] group-hover:text-[#E2B448]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#183F20]/6 px-2.5 py-1 text-[11px] font-semibold text-[#183F20]/75">
                  {item.pill}
                  <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#183F20]/55">
                {item.label}
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#183F20]">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-stone-500">{item.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Main Analytics Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Channel Revenue Breakdown */}
        <div className="rounded-3xl border border-[#183F20]/10 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183F20]/10 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#183F20]">
                Channel Revenue Breakdown
              </h2>
              <p className="text-xs text-[#183F20]/60">
                Comparison of B2C Retail checkout vs B2B Wholesale orders
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="rounded-full bg-[#F7F7EF] px-3 py-1 text-[#183F20]">
                B2C: {formatCurrency(b2cRevenue, "INR")} ({b2cOrders.length})
              </span>
              <span className="rounded-full bg-[#183F20] px-3 py-1 text-[#E2B448]">
                B2B: {formatCurrency(b2bRevenue, "INR")} ({b2bOrders.length})
              </span>
            </div>
          </div>

          <div className="mt-6 h-72">
            {totalRevenue === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#183F20]/20 bg-[#F7F7EF]/60 px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#183F20]/10 text-[#183F20]">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#183F20]">
                  No revenue recorded yet
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#183F20]/65">
                  Once retail checkouts or B2B quotations convert into paid orders,
                  channel revenue bars will appear here automatically.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={56}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#183F20", fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: "#d6d3d1" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#78716c", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    formatter={(value) => [formatCurrency(value, "INR"), "Revenue"]}
                    contentStyle={{
                      borderRadius: "16px",
                      borderColor: "#183F2020",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Bar dataKey="revenue" fill="#183F20" radius={[12, 12, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Catalog & Lead Health */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#183F20]/10 bg-white p-6 shadow-sm lg:col-span-5">
          <div>
            <h2 className="text-lg font-semibold text-[#183F20]">
              Catalog & Lead Health
            </h2>
            <p className="text-xs text-[#183F20]/60">
              Live store readiness and customer mix
            </p>

            <div className="mt-6 space-y-5">
              {/* Published Products Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#183F20]">Published Products</span>
                  <span className="text-[#183F20]/70">
                    {publishedProducts} / {products.length} ({publishRate}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#F7F7EF]">
                  <div
                    className="h-full rounded-full bg-[#183F20] transition-all"
                    style={{ width: `${publishRate}%` }}
                  />
                </div>
              </div>

              {/* Customer Mix */}
              <div className="rounded-2xl bg-[#F7F7EF]/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#183F20]/60">
                  Customer Breakdown
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-3">
                    <p className="text-xs text-stone-500">Retail (B2C)</p>
                    <p className="mt-0.5 font-serif text-xl font-bold text-[#183F20]">
                      {retailCustomers}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3">
                    <p className="text-xs text-stone-500">Wholesale (B2B)</p>
                    <p className="mt-0.5 font-serif text-xl font-bold text-[#183F20]">
                      {wholesaleBuyers}
                    </p>
                  </div>
                </div>
              </div>

              {/* Enquiry Mix */}
              <div className="rounded-2xl bg-[#F7F7EF]/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#183F20]/60">
                  Enquiry Pipeline
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-3">
                    <p className="text-xs text-stone-500">International Export</p>
                    <p className="mt-0.5 font-serif text-xl font-bold text-[#183F20]">
                      {exportEnquiries}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3">
                    <p className="text-xs text-stone-500">Domestic Bulk</p>
                    <p className="mt-0.5 font-serif text-xl font-bold text-[#183F20]">
                      {domesticEnquiries}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-[#183F20]/10 pt-4">
            <Link
              href="/admin/orders"
              className="rounded-full bg-[#183F20] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123018]"
            >
              View Orders
            </Link>
            <Link
              href="/admin/enquiries"
              className="rounded-full border border-[#183F20]/20 bg-[#F7F7EF] px-4 py-2 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20]/10"
            >
              Review Enquiries
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
