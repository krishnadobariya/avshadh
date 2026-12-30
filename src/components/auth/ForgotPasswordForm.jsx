"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { forgotPasswordSchema } from "@/utils/validation";
import { forgotPasswordAction } from "@/actions/auth.actions";
import { AuthPaperCutShell } from "@/components/auth/AuthPaperCutShell";

export function ForgotPasswordForm() {
  const [sentMessage, setSentMessage] = useState("");
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit(values) {
    setServerError("");
    setSentMessage("");
    const result = await forgotPasswordAction(values);

    if (!result.ok) {
      setServerError(result.error || "Failed to send reset link.");
      toast.error(result.error || "Failed to send reset link.");
      return;
    }

    setSentMessage(result.message);
    toast.success(result.message);
  }

  return (
    <AuthPaperCutShell>
      <div className="mx-auto max-w-sm py-2">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#183F20]">
          Reset password
        </h1>
        <p className="mt-1.5 text-xs text-stone-500">
          Enter your email and we will send you a secure reset link.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          {serverError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {serverError}
            </div>
          ) : null}
          {sentMessage ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
              {sentMessage}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label className="block pl-2 text-xs font-medium text-stone-600">
              Email address
            </label>
            <input
              type="email"
              {...register("email")}
              placeholder="you@example.com"
              className="w-full rounded-full border border-stone-300 bg-white px-5 py-3 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#183F20] focus:ring-2 focus:ring-[#183F20]/15 focus:outline-none"
            />
            {errors.email ? (
              <p className="pl-2 text-xs text-red-600">{errors.email.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#2E4836] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183F20] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Sending link..." : "Send Reset Link"}
          </button>

          <p className="pt-2 text-center text-xs text-stone-600">
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-[#183F20] hover:underline">
              Back to Log in
            </Link>
          </p>
        </form>
      </div>
    </AuthPaperCutShell>
  );
}
