"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { resetPasswordSchema } from "@/utils/validation";
import { resetPasswordAction } from "@/actions/auth.actions";
import { AuthPaperCutShell } from "@/components/auth/AuthPaperCutShell";

export function ResetPasswordForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  async function onSubmit(values) {
    setServerError("");
    const result = await resetPasswordAction(values);

    if (!result.ok) {
      setServerError(result.error || "Could not reset password.");
      toast.error(result.error || "Could not reset password.");
      return;
    }

    toast.success("Password updated. Redirecting to your account...");
    router.push("/account");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-full border border-stone-300 bg-white px-5 py-3 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#183F20] focus:ring-2 focus:ring-[#183F20]/15 focus:outline-none";

  return (
    <AuthPaperCutShell>
      <div className="mx-auto max-w-sm py-2">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#183F20]">
          New password
        </h1>
        <p className="mt-1.5 text-xs text-stone-500">
          Choose a strong password for your AVSHDH ORGANICS account.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          {serverError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {serverError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label className="block pl-2 text-xs font-medium text-stone-600">
              New Password
            </label>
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

          <div className="space-y-1.5">
            <label className="block pl-2 text-xs font-medium text-stone-600">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword")}
              placeholder="Re-enter password"
              className={inputClass}
            />
            {errors.confirmPassword ? (
              <p className="pl-2 text-xs text-red-600">
                {errors.confirmPassword.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#2E4836] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183F20] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </AuthPaperCutShell>
  );
}
