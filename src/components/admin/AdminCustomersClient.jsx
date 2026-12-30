"use client";

import { useState } from "react";
import { Mail, MessageSquare, X } from "lucide-react";
import { formatDate } from "@/utils/format";
import { GlobalCustomerChatPanel } from "@/components/admin/GlobalCustomerChatPanel";

export function AdminCustomersClient({ customers = [] }) {
  const [activeCustomer, setActiveCustomer] = useState(null);

  return (
    <>
      <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-[#F7F7EF] text-[11px] font-bold uppercase tracking-wider text-[#183F20]/70">
              <tr>
                <th className="px-5 py-3.5">Name / Company</th>
                <th className="px-5 py-3.5">Email &amp; Phone</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Country</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Global Chat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {customers.map((c) => {
                const name =
                  c.full_name || c.email?.split("@")[0] || "Customer";
                const initial = name.charAt(0).toUpperCase();
                return (
                  <tr key={c.id} className="hover:bg-[#F7F7EF]/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2E6] font-serif text-sm font-bold text-[#183F20]">
                          {initial}
                        </div>
                        <div>
                          <p className="font-semibold text-[#183F20]">
                            {c.full_name || "—"}
                          </p>
                          {c.company_name ? (
                            <p className="text-xs text-stone-500">
                              {c.company_name}{" "}
                              {c.business_type ? `(${c.business_type})` : ""}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      <p className="font-medium text-[#183F20]">{c.email}</p>
                      <p className="text-xs text-stone-500">{c.phone || "—"}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          c.role === "b2b_buyer"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-[#EEF2E6] text-[#183F20]"
                        }`}
                      >
                        {c.role === "b2b_buyer"
                          ? "Wholesale Buyer"
                          : "Retail Customer"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {c.country || "India"}
                    </td>
                    <td className="px-5 py-3.5 text-stone-500">
                      {formatDate(c.created_at)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveCustomer(c)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-3.5 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        View Chat
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Customer Chat Drawer */}
      {activeCustomer && (
        <div
          onClick={() => setActiveCustomer(null)}
          className="fixed inset-0 z-[60] flex justify-end bg-black/40 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#183F20]/10 bg-[#183F20] px-6 py-4 text-white">
              <div className="min-w-0">
                <p className="truncate font-serif text-lg font-bold">
                  {activeCustomer.full_name || activeCustomer.email}
                </p>
                <p className="flex items-center gap-1.5 truncate text-xs text-white/80">
                  <Mail className="h-3.5 w-3.5 text-[#E2B448]" />
                  {activeCustomer.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCustomer(null)}
                className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <GlobalCustomerChatPanel
                customerEmail={activeCustomer.email}
                userId={activeCustomer.id}
                fullHeight
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
