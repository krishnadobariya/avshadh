"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/utils/format";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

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

  const chartData = [
    { name: "B2C Retail", orders: b2cOrders.length, revenue: b2cRevenue },
    { name: "B2B Wholesale", orders: b2bOrders.length, revenue: b2bRevenue },
  ];

  const publishedProducts = products.filter((p) => p.is_published).length;
  const retailCustomers = customers.filter((c) => c.role === "customer").length;
  const wholesaleBuyers = customers.filter((c) => c.role === "b2b_buyer").length;
  const exportEnquiries = enquiries.filter(
    (e) => e.enquiry_type === "international_export"
  ).length;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase text-stone-500">Sales Report</p>
            <p className="mt-1 text-xl font-bold text-[#183F20]">
              {formatCurrency(b2cRevenue + b2bRevenue, "INR")}
            </p>
            <p className="text-xs text-stone-500">{orders.length} total orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase text-stone-500">Product Report</p>
            <p className="mt-1 text-xl font-bold text-[#183F20]">
              {publishedProducts} / {products.length}
            </p>
            <p className="text-xs text-stone-500">Published / Total products</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase text-stone-500">Enquiry Report</p>
            <p className="mt-1 text-xl font-bold text-[#183F20]">
              {enquiries.length}
            </p>
            <p className="text-xs text-stone-500">{exportEnquiries} international export</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase text-stone-500">Customer Report</p>
            <p className="mt-1 text-xl font-bold text-[#183F20]">
              {customers.length}
            </p>
            <p className="text-xs text-stone-500">
              {retailCustomers} retail · {wholesaleBuyers} B2B
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">
            Channel Revenue Breakdown
          </h2>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#245C28" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
