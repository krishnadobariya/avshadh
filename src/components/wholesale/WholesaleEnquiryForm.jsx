"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { ENQUIRY_TYPES } from "@/config/constants";
import { wholesaleEnquirySchema } from "@/utils/validation";
import { submitWholesaleEnquiry } from "@/actions/enquiry.actions";

const QUICK_PRODUCTS = [
  "Corn DDGS",
  "Rice DDGS",
  "Garlic Powder",
  "Red Onion Powder",
  "Moringa Powder",
  "SD Tomato Powder",
];

const EXPORT_COUNTRIES = [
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
  const [customCountry, setCustomCountry] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(wholesaleEnquirySchema),
    defaultValues: {
      customerSegment: "b2b",
      enquiryType: ENQUIRY_TYPES.DOMESTIC_B2B,
      companyName: defaultProfile?.company_name || "",
      contactName: defaultProfile?.full_name || "",
      email: defaultProfile?.email || "",
      phone: defaultProfile?.phone || "",
      country: defaultProfile?.country || "India",
      productInterest: initialProduct || "",
      quantityMt: 1,
      unit: "Metric Ton",
    },
  });

  const selectedSegment = watch("customerSegment");
  const selectedEnquiryType = watch("enquiryType");
  const selectedUnit = watch("unit");
  const selectedProduct = watch("productInterest");
  const selectedQuantity = watch("quantityMt");
  const selectedCountry = watch("country");
  const selectedDestination = watch("destinationLocation");

  async function onSubmit(values) {
    setServerError("");
    if (values.country === "Other" && customCountry.trim().length < 2) {
      setServerError("Please enter your destination country.");
      toast.error("Please enter your destination country.");
      return;
    }

    const payload = {
      ...values,
      country: values.country === "Other" ? customCountry.trim() : values.country,
    };

    const result = await submitWholesaleEnquiry(payload);

    if (!result.ok) {
      setServerError(result.error || "Failed to send your request.");
      toast.error(result.error || "Failed to send your request.");
      return;
    }

    toast.success(result.message || "Quote request sent! We will reply within 24 hours.");
    setCustomCountry("");
    reset();
  }

  const inputClass =
    "w-full rounded-xl border border-stone-200 bg-[#F9F9F4] px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:bg-white focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";
  const labelClass = "block text-xs font-semibold text-[#183F20]/85";

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      {/* Left 8 Cols: Clean Airy White Form Card */}
      <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8 lg:p-10">
        <div className="border-b border-stone-100 pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2E6] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#183F20]">
            <Sparkles className="h-3.5 w-3.5 text-[#C6A64B]" />
            B2B &amp; B2C Product Enquiry
          </span>
          <h2 className="mt-3 font-serif text-2xl font-bold tracking-tight text-[#183F20] sm:text-3xl">
            Request a Product &amp; Price Quote
          </h2>
          <p className="mt-1.5 text-sm text-stone-600">
            Enquire for personal retail packs (B2C) or bulk wholesale &amp; global export orders (B2B) across DDGS and dehydrated powders.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-8">
          {serverError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          ) : null}

          {/* Part 1: Your Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#183F20] text-[11px] font-bold text-[#E2B448]">
                1
              </span>
              <h3 className="text-sm font-bold text-[#183F20]">Your Contact Details</h3>
              <span className="h-px flex-1 bg-stone-100" />
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-stone-200 bg-[#F9F9F4] p-1.5">
              <button
                type="button"
                onClick={() => {
                  setValue("customerSegment", "b2b");
                  setValue("unit", "Metric Ton");
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  selectedSegment === "b2b"
                    ? "bg-[#183F20] text-white shadow-xs"
                    : "text-[#183F20]/70 hover:bg-white"
                }`}
              >
                <Package className="h-3.5 w-3.5 text-[#E2B448]" />
                Business / Bulk (B2B)
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue("customerSegment", "b2c");
                  setValue("unit", "Kilogram");
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  selectedSegment === "b2c"
                    ? "bg-[#183F20] text-white shadow-xs"
                    : "text-[#183F20]/70 hover:bg-white"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E2B448]" />
                Personal / Retail (B2C)
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className={labelClass}>
                  {selectedSegment === "b2c"
                    ? "Company / Organization (Optional)"
                    : "Company or Farm Name"}
                </label>
                <input
                  {...register("companyName")}
                  placeholder={
                    selectedSegment === "b2c"
                      ? "Optional for personal orders"
                      : "e.g. Bharat Foods Pvt Ltd"
                  }
                  className={inputClass}
                />
                {errors.companyName ? (
                  <p className="text-xs text-red-600">{errors.companyName.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label className={labelClass}>Your Full Name</label>
                <input
                  {...register("contactName")}
                  placeholder="e.g. Rajesh Patel"
                  className={inputClass}
                />
                {errors.contactName ? (
                  <p className="text-xs text-red-600">{errors.contactName.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  {...register("email")}
                  placeholder="you@company.com"
                  className={inputClass}
                />
                {errors.email ? (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label className={labelClass}>Phone or WhatsApp Number</label>
                <input
                  {...register("phone")}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
                {errors.phone ? (
                  <p className="text-xs text-red-600">{errors.phone.message}</p>
                ) : null}
              </div>
            </div>
          </div>

          {/* Part 2: What You Want to Order */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#183F20] text-[11px] font-bold text-[#E2B448]">
                2
              </span>
              <h3 className="text-sm font-bold text-[#183F20]">Product &amp; Quantity</h3>
              <span className="h-px flex-1 bg-stone-100" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label className={labelClass}>Where do you want delivery?</label>
                <div className="grid grid-cols-2 gap-2 rounded-2xl border border-stone-200 bg-[#F9F9F4] p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setValue("enquiryType", ENQUIRY_TYPES.DOMESTIC_B2B);
                      setValue("country", "India", { shouldValidate: true });
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                      selectedEnquiryType === ENQUIRY_TYPES.DOMESTIC_B2B
                        ? "bg-[#183F20] text-white shadow-xs"
                        : "text-[#183F20]/70 hover:bg-white"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#E2B448]" />
                    Delivery in India
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setValue("enquiryType", ENQUIRY_TYPES.INTERNATIONAL_EXPORT);
                      if (!selectedCountry || selectedCountry === "India") {
                        setValue("country", "United Arab Emirates", { shouldValidate: true });
                      }
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                      selectedEnquiryType === ENQUIRY_TYPES.INTERNATIONAL_EXPORT
                        ? "bg-[#183F20] text-white shadow-xs"
                        : "text-[#183F20]/70 hover:bg-white"
                    }`}
                  >
                    <Globe2 className="h-3.5 w-3.5 text-[#E2B448]" />
                    Export Outside India
                  </button>
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className={labelClass}>Which Product do you need?</label>
                {products.length > 0 ? (
                  <select {...register("productInterest")} className={inputClass}>
                    <option value="">Select a product...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input
                      {...register("productInterest")}
                      placeholder="Type a product name or tap one below..."
                      className={inputClass}
                    />
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {QUICK_PRODUCTS.map((item) => {
                        const active = selectedProduct === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setValue("productInterest", item, { shouldValidate: true })}
                            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                              active
                                ? "border-[#183F20] bg-[#183F20] text-white"
                                : "border-stone-200 bg-[#F9F9F4] text-[#183F20]/80 hover:border-[#E2B448] hover:bg-[#E2B448]/15"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
                {errors.productInterest ? (
                  <p className="text-xs text-red-600">{errors.productInterest.message}</p>
                ) : null}
              </div>

              {selectedEnquiryType === ENQUIRY_TYPES.INTERNATIONAL_EXPORT ? (
                <div className="space-y-2">
                  <label className={labelClass}>Destination Country</label>
                  <select {...register("country")} className={inputClass}>
                    {EXPORT_COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {selectedCountry === "Other" ? (
                    <input
                      type="text"
                      value={customCountry}
                      onChange={(e) => setCustomCountry(e.target.value)}
                      placeholder="Enter your country name..."
                      className={inputClass}
                      required
                    />
                  ) : null}
                  {errors.country ? (
                    <p className="text-xs text-red-600">{errors.country.message}</p>
                  ) : null}
                </div>
              ) : null}

              <div
                className={`grid grid-cols-2 gap-3 ${
                  selectedEnquiryType === ENQUIRY_TYPES.DOMESTIC_B2B ? "sm:col-span-2" : ""
                }`}
              >
                <div className="space-y-1.5">
                  <label className={labelClass}>How Much?</label>
                  <input
                    type="number"
                    step="0.1"
                    {...register("quantityMt")}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={labelClass}>Unit</label>
                  <div className="grid h-[42px] grid-cols-2 gap-1 rounded-xl border border-stone-200 bg-[#F9F9F4] p-1">
                    <button
                      type="button"
                      onClick={() => setValue("unit", "Metric Ton")}
                      className={`rounded-lg text-xs font-bold transition-colors ${
                        selectedUnit === "Metric Ton"
                          ? "bg-[#183F20] text-white"
                          : "text-[#183F20]/70 hover:bg-white"
                      }`}
                    >
                      Tons
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue("unit", "Kilogram")}
                      className={`rounded-lg text-xs font-bold transition-colors ${
                        selectedUnit === "Kilogram"
                          ? "bg-[#183F20] text-white"
                          : "text-[#183F20]/70 hover:bg-white"
                      }`}
                    >
                      Kilos
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Part 3: Delivery & Packing */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#183F20] text-[11px] font-bold text-[#E2B448]">
                3
              </span>
              <h3 className="text-sm font-bold text-[#183F20]">Packing &amp; Delivery Place</h3>
              <span className="h-px flex-1 bg-stone-100" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className={labelClass}>Bag / Packing Size</label>
                <input
                  {...register("packagingRequirement")}
                  placeholder={
                    selectedSegment === "b2c"
                      ? "e.g. 250g pouch, 500g pack, 1 kg pack"
                      : "e.g. 25 kg kraft bag, 50 kg PP sack"
                  }
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className={labelClass}>
                  {selectedEnquiryType === ENQUIRY_TYPES.INTERNATIONAL_EXPORT
                    ? "Destination City or Sea Port"
                    : "Delivery City & State"}
                </label>
                <input
                  {...register("destinationLocation")}
                  placeholder={
                    selectedEnquiryType === ENQUIRY_TYPES.INTERNATIONAL_EXPORT
                      ? "e.g. Dubai (Jebel Ali), Rotterdam, Singapore"
                      : "e.g. Mumbai, Ahmedabad, Pune"
                  }
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className={labelClass}>
                  Any Special Requests? (Optional)
                </label>
                <textarea
                  rows={3}
                  {...register("message")}
                  placeholder="Tell us your preferred delivery date, powder fineness, or shipping terms..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="flex flex-col items-start justify-between gap-4 border-t border-stone-100 pt-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-600">
              <CheckCircle2 className="h-4 w-4 text-[#245C28]" />
              <span>Free quote with no obligation · Reply within 24 hours</span>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#183F20] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#245C28] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <span>{isSubmitting ? "Sending..." : "Get My Quote"}</span>
              <ArrowRight className="h-4 w-4 text-[#E2B448]" />
            </button>
          </div>
        </form>
      </div>

      {/* Right 4 Cols: Live Quote Summary + Direct Help */}
      <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
        {/* Live Quote Summary Card */}
        <div className="rounded-3xl border border-[#C6A64B]/40 bg-[#F7F7EF] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#245C28]">
              Your Quote Summary
            </span>
            <span className="rounded-full bg-[#E2B448]/25 px-2.5 py-0.5 text-[10px] font-bold text-[#183F20]">
              Live Preview
            </span>
          </div>

          <div className="mt-5 space-y-3.5 border-t border-[#183F20]/10 pt-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs text-stone-500">Order Type</span>
              <span className="text-right text-xs font-semibold text-[#183F20]">
                {selectedEnquiryType === ENQUIRY_TYPES.INTERNATIONAL_EXPORT
                  ? "Export Outside India"
                  : "Delivery in India"}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs text-stone-500">Product</span>
              <span className="text-right text-xs font-semibold text-[#183F20]">
                {selectedProduct || "Not chosen yet"}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs text-stone-500">Quantity</span>
              <span className="text-right text-xs font-semibold text-[#183F20]">
                {selectedQuantity || 1}{" "}
                {selectedUnit === "Kilogram" ? "Kilos (KG)" : "Tons (MT)"}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs text-stone-500">Destination</span>
              <span className="text-right text-xs font-semibold text-[#183F20]">
                {selectedDestination
                  ? `${selectedDestination}, ${selectedCountry || "India"}`
                  : selectedCountry || "India"}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-white p-3.5 text-xs text-[#183F20]/80">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#245C28]" />
            <span>Every bulk order includes a batch lab test report.</span>
          </div>
        </div>

        {/* Buyer Account & Direct Email Card */}
        <div className="rounded-3xl bg-[#183F20] p-6 text-white shadow-md">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#E2B448]">
            <Package className="h-4 w-4" />
            Need Help or Regular Supply?
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#F7F7EF]/85">
            Create a free buyer account to view bulk rate cards, save past orders, and download lab reports anytime.
          </p>

          <Link
            href="/wholesale/register"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] transition-colors hover:bg-white"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Create Buyer Account
          </Link>

          <div className="mt-5 border-t border-white/15 pt-4 text-xs">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E2B448]">
              Talk to Our Team Directly
            </p>
            <a
              href="mailto:avshdhorganics@gmail.com"
              className="mt-2 flex items-center gap-2 font-medium text-white hover:text-[#E2B448]"
            >
              <Mail className="h-3.5 w-3.5 text-[#E2B448]" />
              avshdhorganics@gmail.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
