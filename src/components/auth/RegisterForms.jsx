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
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {serverError}
        </div>
      ) : null}

      <div className="space-y-1">
        <label className="text-sm font-medium text-stone-700">Full Name</label>
        <input
          {...register("fullName")}
          placeholder="Your full name"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
        />
        {errors.fullName ? (
          <p className="text-xs text-red-600">{errors.fullName.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-stone-700">Email</label>
        <input
          type="email"
          {...register("email")}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
        />
        {errors.email ? (
          <p className="text-xs text-red-600">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-stone-700">Phone</label>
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
        <label className="text-sm font-medium text-stone-700">Password</label>
        <input
          type="password"
          {...register("password")}
          placeholder="Minimum 8 characters"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
        />
        {errors.password ? (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating account..." : "Register as Retail Customer"}
      </Button>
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
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      {serverError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 sm:col-span-2">
          {serverError}
        </div>
      ) : null}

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
        <label className="text-sm font-medium text-stone-700">Company Name</label>
        <input
          {...register("companyName")}
          placeholder="Company / Firm name"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
        />
        {errors.companyName ? (
          <p className="text-xs text-red-600">{errors.companyName.message}</p>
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
        <label className="text-sm font-medium text-stone-700">Phone</label>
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
        <label className="text-sm font-medium text-stone-700">Country</label>
        <input
          {...register("country")}
          placeholder="India / UAE / USA"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
        />
        {errors.country ? (
          <p className="text-xs text-red-600">{errors.country.message}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-stone-700">Business Type</label>
        <select
          {...register("businessType")}
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
        >
          {BUSINESS_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors.businessType ? (
          <p className="text-xs text-red-600">{errors.businessType.message}</p>
        ) : null}
      </div>

      <div className="space-y-1 sm:col-span-2">
        <label className="text-sm font-medium text-stone-700">Password</label>
        <input
          type="password"
          {...register("password")}
          placeholder="Minimum 8 characters"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
        />
        {errors.password ? (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Register as Wholesale Buyer"}
        </Button>
      </div>
    </form>
  );
}

export function RegisterForms() {
  const [tab, setTab] = useState("retail");

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[#183F20]">Create Your Account</h2>
          <p className="text-sm text-stone-600">
            Select whether you are registering for domestic retail or B2B wholesale.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F7F7EF] p-1">
          <button
            type="button"
            onClick={() => setTab("retail")}
            className={`rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
              tab === "retail"
                ? "bg-[#245C28] text-white shadow-xs"
                : "text-stone-700 hover:text-[#183F20]"
            }`}
          >
            Retail Customer (B2C)
          </button>
          <button
            type="button"
            onClick={() => setTab("wholesale")}
            className={`rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
              tab === "wholesale"
                ? "bg-[#245C28] text-white shadow-xs"
                : "text-stone-700 hover:text-[#183F20]"
            }`}
          >
            Wholesale Buyer (B2B)
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {tab === "retail" ? (
          <RetailRegistrationForm />
        ) : (
          <WholesaleRegistrationForm />
        )}

        <p className="text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#245C28] hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
