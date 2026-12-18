"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { forgotPasswordSchema } from "@/utils/validation";
import { forgotPasswordAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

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
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <h2 className="text-xl font-semibold text-[#183F20]">Reset Password</h2>
        <p className="text-sm text-stone-600">
          Enter your account email and we will send you a password reset link.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {serverError}
            </div>
          ) : null}
          {sentMessage ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
              {sentMessage}
            </div>
          ) : null}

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

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending link..." : "Send Reset Link"}
          </Button>

          <p className="text-center text-sm text-stone-600">
            <Link href="/login" className="font-semibold text-[#245C28] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
