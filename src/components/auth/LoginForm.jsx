"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema } from "@/utils/validation";
import { loginAction } from "@/actions/auth.actions";
import { AuthPaperCutShell } from "@/components/auth/AuthPaperCutShell";

export function LoginForm({ nextPath = "/account" }) {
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

    toast.success("Signed in successfully.");
    const target =
      result.data?.role === "admin" ? "/admin" : nextPath || "/account";
    router.push(target);
    router.refresh();
  }

  const inputClass =
    "w-full rounded-full border border-stone-300 bg-white px-5 py-3 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#183F20] focus:ring-2 focus:ring-[#183F20]/15 focus:outline-none";

  return (
    <AuthPaperCutShell>
      <div className="mx-auto max-w-sm py-2">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#183F20]">
          Log in
        </h1>
        <p className="mt-1.5 text-xs text-stone-500">
          Sign in to your retail, B2B buyer, or admin account.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          {serverError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {serverError}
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
              className={inputClass}
            />
            {errors.email ? (
              <p className="pl-2 text-xs text-red-600">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label className="block pl-2 text-xs font-medium text-stone-600">
              Password
            </label>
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
                className="absolute top-1/2 right-4 -translate-y-1/2 text-stone-400 transition-colors hover:text-[#183F20]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password ? (
              <p className="pl-2 text-xs text-red-600">{errors.password.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-full bg-[#2E4836] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183F20] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Log in"}
          </button>

          <div className="flex items-center gap-3 pt-2">
            <span className="h-px flex-1 bg-stone-200" />
            <span className="text-[11px] text-stone-400">or</span>
            <span className="h-px flex-1 bg-stone-200" />
          </div>

          <div className="space-y-2 text-center text-xs">
            <p>
              <Link
                href="/forgot-password"
                className="font-medium text-[#245C28] hover:underline"
              >
                Forgot login or password?
              </Link>
            </p>
            <p className="text-stone-600">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#183F20] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </form>
      </div>
    </AuthPaperCutShell>
  );
}
