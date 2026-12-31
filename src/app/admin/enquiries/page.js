import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowRight, Globe } from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateFeedback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getWholesaleEnquiries } from "@/services/enquiries.service";
import { formatDate } from "@/utils/format";

async function AdminEnquiriesList() {
  await connection();
  const { data, error, isConfigured } = await getWholesaleEnquiries();

  if (!isConfigured) {
    return (
      <EmptyState
        title="Supabase not configured"
        description="Connect Supabase to view B2B wholesale and international export enquiries."
      />
    );
  }

  if (error) {
    return <ErrorState title="Unable to load enquiries" description={error.message} />;
  }

  if (!data.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-white px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
          <Globe className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
          No wholesale enquiries yet
        </h2>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600 sm:text-sm">
          B2B and international export enquiries will appear here once submitted.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-[#183F20]/10 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#183F20]/10 bg-[#F7F7EF] text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
          <tr>
            <th className="px-6 py-4">Buyer &amp; Company</th>
            <th className="px-6 py-4">Product &amp; Quantity</th>
            <th className="px-6 py-4">Destination</th>
            <th className="px-6 py-4">Date</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#183F20]/10">
          {data.map((item) => {
            const isB2c =
              item.customer_segment === "b2c" ||
              item.company_name === "Retail / Individual Buyer" ||
              (item.unit === "Kilogram" && Number(item.quantity || 0) < 25);

            return (
            <tr
              key={item.id}
              className="transition-colors hover:bg-[#F7F7EF]/60"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <p className="font-serif font-bold text-[#183F20]">
                    {item.company_name}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      isB2c
                        ? "bg-sky-100 text-sky-800"
                        : "bg-[#EEF2E6] text-[#183F20]"
                    }`}
                  >
                    {isB2c ? "B2C" : "B2B"}
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  {item.contact_name} · {item.email}
                </p>
              </td>
              <td className="px-6 py-4">
                <p className="font-semibold text-[#183F20]">
                  {item.product_interest}
                </p>
                <p className="text-xs text-stone-500">
                  {item.quantity} {item.unit || "MT"}
                </p>
              </td>
              <td className="px-6 py-4 text-xs font-medium text-stone-700">
                {item.destination_location
                  ? `${item.destination_location}, ${item.country}`
                  : item.country}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-xs text-stone-500">
                {formatDate(item.created_at)}
              </td>
              <td className="px-6 py-4">
                <span className="inline-flex rounded-full bg-[#EEF2E6] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#183F20]">
                  {item.status}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <Link
                  href={`/admin/enquiries/${item.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#183F20] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#245C28]"
                >
                  Review / Quote
                  <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
                </Link>
              </td>
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminEnquiriesPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Global Export Desk"
        title="B2B & Export Enquiries"
        description="Review incoming domestic wholesale and international bulk requests."
        icon={Globe}
      />
      <Suspense fallback={<LoadingState label="Loading enquiries..." />}>
        <AdminEnquiriesList />
      </Suspense>
    </div>
  );
}
