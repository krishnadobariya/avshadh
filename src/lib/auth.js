import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const USER_ROLES = {
  ADMIN: "admin",
  CUSTOMER: "customer",
  B2B_BUYER: "b2b_buyer",
};

/**
 * Fetch the currently authenticated Supabase user and their profile row.
 * Returns { user: null, profile: null, isConfigured } if not signed in or unconfigured.
 */
export async function getCurrentUser() {
  await connection();
  const supabase = await createClient();
  if (!supabase) {
    return { user: null, profile: null, isConfigured: false };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, profile: null, isConfigured: true };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile: profile || null, isConfigured: true };
}

/**
 * Require an authenticated user in a Server Component or Server Action.
 */
export async function requireAuth(redirectTo = "/login") {
  const { user, profile, isConfigured } = await getCurrentUser();
  if (!isConfigured || !user) {
    redirect(redirectTo);
  }
  return { user, profile };
}

/**
 * Require one of the specified roles (e.g., ['admin']).
 */
export async function requireRole(allowedRoles = [], fallbackRedirect = "/") {
  const { user, profile } = await requireAuth("/login");
  const role = profile?.role || USER_ROLES.CUSTOMER;

  if (!allowedRoles.includes(role)) {
    redirect(fallbackRedirect);
  }

  return { user, profile };
}
