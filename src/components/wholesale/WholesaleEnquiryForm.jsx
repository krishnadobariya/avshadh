"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ENQUIRY_TYPES } from "@/config/constants";
import { wholesaleEnquirySchema } from "@/utils/validation";
import { submitWholesaleEnquiry } from "@/actions/enquiry.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

const COUNTRIES = [
  "India",
  "United Arab Emirates",
  "United States",
  "United Kingdom",
  "Germany",
  "Saudi Arabia",
  "Singapore",
  "Australia",
  "Other",
];

export function WholesaleEnquiryForm({ products = [], initialProduct = "", defaultProfile = null }) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(wholesaleEnquirySchema),
    defaultValues: {
      enquiryType: ENQUIRY_TYPES.DOMESTIC_B2B,
      companyName: defaultProfile?.company_name || "",
      contactName: defaultProfile?.full_name || "",
      email: defaultProfile?.email || "",
      phone: defaultProfile?.phone || "",
      country: defaultProfile?.country || "India",
      productInterest: initialProduct || products[0]?.name || "",
      quantityMt: 1,
      unit: "Metric Ton",
    },
  });

  async function onSubmit(values) {
    setServerError("");
    const result = await submitWholesaleEnquiry(values);

    if (!result.ok) {
      setServerError(result.error || "Failed to submit enquiry.");
      toast.error(result.error || "Failed to submit enquiry.");
      return;
    }

    toast.success(result.message || "Enquiry submitted successfully.");
    reset();
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-[#183F20]">
          Request B2B / International Bulk Quote
        </h2>
        <p className="text-sm text-stone-600">
          For DDGS, dehydrated onion, tomato, garlic, ginger powders, and custom bulk orders.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          {serverError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">
              {serverError}
            </div>
          ) : null}

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Company Name</label>
            <input
              {...register("companyName")}
              placeholder="e.g. Bharat Foods Pvt Ltd"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
            {errors.companyName ? (
              <p className="text-xs text-red-600">{errors.companyName.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Contact Person</label>
            <input
              {...register("contactName")}
              placeholder="Full name"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
            {errors.contactName ? (
              <p className="text-xs text-red-600">{errors.contactName.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Business Email</label>
            <input
              type="email"
              {...register("email")}
              placeholder="procurement@company.com"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
            {errors.email ? (
              <p className="text-xs text-red-600">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Phone / WhatsApp</label>
            <input
              {...register("phone")}
              placeholder="+91 98765 43210"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
            {errors.phone ? (
              <p className="text-xs text-red-600">{errors.phone.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Market / Enquiry Type</label>
            <select
              {...register("enquiryType")}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            >
              <option value={ENQUIRY_TYPES.DOMESTIC_B2B}>India Domestic B2B</option>
              <option value={ENQUIRY_TYPES.INTERNATIONAL_EXPORT}>International Bulk Export</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Country</label>
            <select
              {...register("country")}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.country ? (
              <p className="text-xs text-red-600">{errors.country.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Product Selection</label>
            {products.length > 0 ? (
              <select
                {...register("productInterest")}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.name}>{p.name}</option>
                ))}
              </select>
            ) : (
              <input
                {...register("productInterest")}
                placeholder="e.g. Dehydrated Onion Powder, DDGS"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
              />
            )}
            {errors.productInterest ? (
              <p className="text-xs text-red-600">{errors.productInterest.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Quantity</label>
              <input
                type="number"
                step="0.1"
                {...register("quantityMt")}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Unit</label>
              <select
                {...register("unit")}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
              >
                <option value="Metric Ton">Metric Ton (MT)</option>
                <option value="Kilogram">Kilogram (KG)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Packaging Requirement</label>
            <input
              {...register("packagingRequirement")}
              placeholder="e.g. 25kg multi-wall kraft bags, 50kg PP sacks"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Destination Location / Port</label>
            <input
              {...register("destinationLocation")}
              placeholder="e.g. Mumbai / Jebel Ali / Rotterdam"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-sm font-medium text-stone-700">
              Additional Specifications / Incoterms (Optional)
            </label>
            <textarea
              rows={3}
              {...register("message")}
              placeholder="Mesh size, FOB/CIF preference, delivery timeline..."
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Bulk Enquiry"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
