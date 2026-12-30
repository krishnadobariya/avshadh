"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { retailRegisterSchema, wholesaleRegisterSchema } from "@/utils/validation";
import {
  registerRetailAction,
  registerWholesaleAction,
} from "@/actions/auth.actions";
import { AuthPaperCutShell } from "@/components/auth/AuthPaperCutShell";

const inputClass =
  "w-full rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#183F20] focus:ring-2 focus:ring-[#183F20]/15 focus:outline-none";

const BUSINESS_TYPES = [
  "Food Manufacturer / Processor",
  "Spice & Seasoning Brand",
  "Animal Feed Mill",
  "Wholesaler / Distributor",
  "International Importer",
  "HoReCa / Catering",
];

function RetailRegistrationForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(retailRegisterSchema) });

  async function onSubmit(values) {
    setServerError("");
    const result = await registerRetailAction(values);
    if (!result.ok) {
      setServerError(result.error || "Registration failed.");
      toast.error(result.error || "Registration failed.");
      return;
    }

    toast.success(result.message);
    if (!result.data?.needsEmailConfirmation) {
      router.push("/account");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
      {serverError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {serverError}
        </div>
      ) : null}

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Full Name</label>
        <input
          {...register("fullName")}
          placeholder="Your full name"
          className={inputClass}
        />
        {errors.fullName ? (
          <p className="pl-2 text-xs text-red-600">{errors.fullName.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Email</label>
        <input
          type="email"
          {...register("email")}
          placeholder="you@example.com"
          className={inputClass}
        />
        {errors.email ? (
          <p className="pl-2 text-xs text-red-600">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Phone</label>
        <input
          {...register("phone")}
          placeholder="+91 98765 43210"
          className={inputClass}
        />
        {errors.phone ? (
          <p className="pl-2 text-xs text-red-600">{errors.phone.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Password</label>
        <input
          type="password"
          {...register("password")}
          placeholder="Minimum 8 characters"
          className={inputClass}
        />
        {errors.password ? (
          <p className="pl-2 text-xs text-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 w-full rounded-full bg-[#2E4836] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183F20] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Creating account..." : "Create Retail Account"}
      </button>
    </form>
  );
}

function WholesaleRegistrationForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(wholesaleRegisterSchema),
    defaultValues: {
      country: "India",
      businessType: BUSINESS_TYPES[0],
    },
  });

  async function onSubmit(values) {
    setServerError("");
    const result = await registerWholesaleAction(values);
    if (!result.ok) {
      setServerError(result.error || "Wholesale registration failed.");
      toast.error(result.error || "Wholesale registration failed.");
      return;
    }

    toast.success(result.message);
    if (!result.data?.needsEmailConfirmation) {
      router.push("/account");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5 sm:grid-cols-2">
      {serverError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 sm:col-span-2">
          {serverError}
        </div>
      ) : null}

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Contact Person</label>
        <input
          {...register("contactName")}
          placeholder="Full name"
          className={inputClass}
        />
        {errors.contactName ? (
          <p className="pl-2 text-xs text-red-600">{errors.contactName.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Company Name</label>
        <input
          {...register("companyName")}
          placeholder="Company / Firm name"
          className={inputClass}
        />
        {errors.companyName ? (
          <p className="pl-2 text-xs text-red-600">{errors.companyName.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Business Email</label>
        <input
          type="email"
          {...register("email")}
          placeholder="procurement@company.com"
          className={inputClass}
        />
        {errors.email ? (
          <p className="pl-2 text-xs text-red-600">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Phone</label>
        <input
          {...register("phone")}
          placeholder="+91 98765 43210"
          className={inputClass}
        />
        {errors.phone ? (
          <p className="pl-2 text-xs text-red-600">{errors.phone.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Country</label>
        <input
          {...register("country")}
          placeholder="India / UAE / USA"
          className={inputClass}
        />
        {errors.country ? (
          <p className="pl-2 text-xs text-red-600">{errors.country.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block pl-2 text-xs font-medium text-stone-600">Business Type</label>
        <select
          {...register("businessType")}
          className={inputClass}
        >
          {BUSINESS_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors.businessType ? (
          <p className="pl-2 text-xs text-red-600">{errors.businessType.message}</p>
        ) : null}
      </div>

      <div className="space-y-1 sm:col-span-2">
        <label className="block pl-2 text-xs font-medium text-stone-600">Password</label>
        <input
          type="password"
          {...register("password")}
          placeholder="Minimum 8 characters"
          className={inputClass}
        />
        {errors.password ? (
          <p className="pl-2 text-xs text-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      <div className="pt-1 sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-[#2E4836] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183F20] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create B2B Buyer Account"}
        </button>
      </div>
    </form>
  );
}

export function RegisterForms({ defaultTab = "retail" }) {
  const [tab, setTab] = useState(defaultTab);

  return (
    <AuthPaperCutShell wide>
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#183F20]">
          Create account
        </h1>
        <p className="mt-1.5 text-xs text-stone-500">
          Choose Retail Customer or Wholesale Buyer to get started.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-full border border-stone-200 bg-[#F7F7EF] p-1">
          <button
            type="button"
            onClick={() => setTab("retail")}
            className={`cursor-pointer rounded-full py-2 text-xs font-semibold transition-all ${
              tab === "retail"
                ? "bg-[#2E4836] text-white shadow-xs"
                : "text-stone-600 hover:text-[#183F20]"
            }`}
          >
            Retail Customer
          </button>
          <button
            type="button"
            onClick={() => setTab("wholesale")}
            className={`cursor-pointer rounded-full py-2 text-xs font-semibold transition-all ${
              tab === "wholesale"
                ? "bg-[#2E4836] text-white shadow-xs"
                : "text-stone-600 hover:text-[#183F20]"
            }`}
          >
            B2B / Wholesale Buyer
          </button>
        </div>

        <div className="mt-6">
          {tab === "retail" ? (
            <RetailRegistrationForm />
          ) : (
            <WholesaleRegistrationForm />
          )}
        </div>

        <p className="mt-5 text-center text-xs text-stone-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#183F20] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </AuthPaperCutShell>
  );
}
