"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { resetPasswordSchema } from "@/utils/validation";
import { resetPasswordAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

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

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <h2 className="text-xl font-semibold text-[#183F20]">Choose New Password</h2>
        <p className="text-sm text-stone-600">
          Enter a new password for your AVSHDH ORGANICS account.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {serverError}
            </div>
          ) : null}

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">New Password</label>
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

          <div className="space-y-1">
            <label className="text-sm font-medium text-stone-700">Confirm Password</label>
            <input
              type="password"
              {...register("confirmPassword")}
              placeholder="Re-enter password"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            />
            {errors.confirmPassword ? (
              <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
            ) : null}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
