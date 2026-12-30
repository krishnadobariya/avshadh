"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  Boxes,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Lock,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { loginSchema } from "@/utils/validation";
import { loginAction } from "@/actions/auth.actions";

export function AdminLoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values) {
    setServerError("");
    const result = await loginAction(values);

    if (!result.ok) {
      setServerError(result.error || "Sign in failed.");
      toast.error(result.error || "Sign in failed.");
      return;
    }

    if (result.data?.role !== "admin") {
      const msg = "This account does not have Administrator access.";
      setServerError(msg);
      toast.error(msg);
      return;
    }

    toast.success("Welcome to AVSHDH Admin Portal.");
    router.push("/admin");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-stone-300 bg-[#F9F9F4] px-4 py-3 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#183F20] focus:bg-white focus:ring-2 focus:ring-[#183F20]/15 focus:outline-none";

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0D2111] px-4 py-12 sm:px-6">
      {/* Ambient Emerald & Gold Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-[#245C28]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-28 h-96 w-96 rounded-full bg-[#E2B448]/15 blur-3xl"
      />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/15 bg-white shadow-[0_30px_80px_-15px_rgba(0,0,0,0.55)] lg:grid-cols-12">
        {/* Left 5 Cols: Dark Admin Security Console Panel */}
        <div className="flex flex-col justify-between gap-8 bg-[#14331A] p-8 text-white sm:p-10 lg:col-span-5">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E2B448]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Console
            </span>

            <div>
              <h1 className="font-serif text-2xl font-bold leading-snug text-white sm:text-3xl">
                AVSHDH ORGANICS
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#F7F7EF]/80 sm:text-sm">
                Restricted management portal for products, pricing, orders, and global export enquiries.
              </p>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-5 text-xs text-[#F7F7EF]/85">
              <p className="flex items-center gap-2.5">
                <Boxes className="h-4 w-4 shrink-0 text-[#E2B448]" />
                Catalog, Variants &amp; Live Inventory
              </p>
              <p className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 shrink-0 text-[#E2B448]" />
                Retail Orders &amp; Razorpay Verification
              </p>
              <p className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#E2B448]" />
                B2B Quotations &amp; Export Desk
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#E2B448] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Storefront
          </Link>
        </div>

        {/* Right 7 Cols: Crisp Admin Sign-In Form */}
        <div className="bg-white p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto max-w-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#245C28]">
              <Lock className="h-3.5 w-3.5 text-[#C6A64B]" />
              Administrator Sign In
            </div>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#183F20] sm:text-3xl">
              Sign in to Admin Panel
            </h2>
            <p className="mt-1.5 text-xs text-stone-500">
              Use your administrator email and password to continue.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
              {serverError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {serverError}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#183F20]/85">
                  Admin Email
                </label>
                <input
                  type="email"
                  {...register("email")}
                  placeholder="admin@avshdhorganics.com"
                  className={inputClass}
                />
                {errors.email ? (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#183F20]/85">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#245C28] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="••••••••"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 text-stone-400 hover:text-[#183F20]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className="text-xs text-red-600">{errors.password.message}</p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#183F20] py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Lock className="h-4 w-4 text-[#E2B448]" />
                <span>{isSubmitting ? "Verifying..." : "Access Admin Portal"}</span>
              </button>
            </form>

            <p className="mt-6 border-t border-stone-100 pt-4 text-center text-xs text-stone-500">
              Customer or B2B Buyer?{" "}
              <Link href="/login" className="font-semibold text-[#183F20] hover:underline">
                Go to Customer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
