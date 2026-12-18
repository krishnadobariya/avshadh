"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { actionError, actionSuccess } from "@/lib/errors";
import { siteConfig } from "@/config/site";
import { getEmailConfig, sendEmail } from "@/lib/email/resend";
import {
  adminNewCustomerTemplate,
  customerRegistrationTemplate,
} from "@/lib/email/templates";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  retailRegisterSchema,
  validateWithSchema,
  wholesaleRegisterSchema,
} from "@/utils/validation";

export async function loginAction(rawInput) {
  const validation = validateWithSchema(loginSchema, rawInput);
  if (!validation.ok) {
    return actionError(validation.error, validation.fieldErrors);
  }

  const supabase = await createClient();
  if (!supabase) {
    return actionError(
      "Supabase is not configured yet. Please add your project keys in .env.local."
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: validation.data.email,
    password: validation.data.password,
  });

  if (error) {
    return actionError(error.message || "Invalid email or password.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  revalidatePath("/", "layout");

  return actionSuccess(
    { role: profile?.role || "customer" },
    "Signed in successfully."
  );
}

export async function registerRetailAction(rawInput) {
  const validation = validateWithSchema(retailRegisterSchema, rawInput);
  if (!validation.ok) {
    return actionError(validation.error, validation.fieldErrors);
  }

  const supabase = await createClient();
  if (!supabase) {
    return actionError(
      "Supabase is not configured yet. Please add your project keys in .env.local."
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email: validation.data.email,
    password: validation.data.password,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback?next=/account`,
      data: {
        account_type: "customer",
        full_name: validation.data.fullName,
        phone: validation.data.phone,
        country: "India",
      },
    },
  });

  if (error) {
    return actionError(error.message || "Registration failed.");
  }

  revalidatePath("/", "layout");

  const { adminEmail } = getEmailConfig();
  await Promise.allSettled([
    sendEmail({
      to: validation.data.email,
      ...customerRegistrationTemplate({
        name: validation.data.fullName,
        accountType: "Retail Customer",
      }),
    }),
    sendEmail({
      to: adminEmail,
      ...adminNewCustomerTemplate({
        email: validation.data.email,
        name: validation.data.fullName,
        role: "customer",
      }),
    }),
  ]);

  const needsEmailConfirmation = !data.session;
  return actionSuccess(
    { needsEmailConfirmation },
    needsEmailConfirmation
      ? "Account created! Please check your email to confirm your address."
      : "Account created and signed in."
  );
}

export async function registerWholesaleAction(rawInput) {
  const validation = validateWithSchema(wholesaleRegisterSchema, rawInput);
  if (!validation.ok) {
    return actionError(validation.error, validation.fieldErrors);
  }

  const supabase = await createClient();
  if (!supabase) {
    return actionError(
      "Supabase is not configured yet. Please add your project keys in .env.local."
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email: validation.data.email,
    password: validation.data.password,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback?next=/account`,
      data: {
        account_type: "b2b_buyer",
        full_name: validation.data.contactName,
        company_name: validation.data.companyName,
        phone: validation.data.phone,
        country: validation.data.country,
        business_type: validation.data.businessType,
      },
    },
  });

  if (error) {
    return actionError(error.message || "Wholesale registration failed.");
  }

  revalidatePath("/", "layout");

  const { adminEmail } = getEmailConfig();
  await Promise.allSettled([
    sendEmail({
      to: validation.data.email,
      ...customerRegistrationTemplate({
        name: validation.data.contactName,
        accountType: "Wholesale Buyer",
      }),
    }),
    sendEmail({
      to: adminEmail,
      ...adminNewCustomerTemplate({
        email: validation.data.email,
        name: `${validation.data.contactName} (${validation.data.companyName})`,
        role: "b2b_buyer",
      }),
    }),
  ]);

  const needsEmailConfirmation = !data.session;
  return actionSuccess(
    { needsEmailConfirmation },
    needsEmailConfirmation
      ? "Wholesale account created! Please check your email to confirm your address."
      : "Wholesale account created and signed in."
  );
}

export async function logoutAction() {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  return actionSuccess(null, "Signed out.");
}

export async function forgotPasswordAction(rawInput) {
  const validation = validateWithSchema(forgotPasswordSchema, rawInput);
  if (!validation.ok) {
    return actionError(validation.error, validation.fieldErrors);
  }

  const supabase = await createClient();
  if (!supabase) {
    return actionError(
      "Supabase is not configured yet. Please add your project keys in .env.local."
    );
  }

  const { error } = await supabase.auth.resetPasswordForEmail(
    validation.data.email,
    {
      redirectTo: `${siteConfig.url}/auth/callback?next=/reset-password`,
    }
  );

  if (error) {
    return actionError(error.message || "Could not send reset email.");
  }

  return actionSuccess(
    null,
    "If an account exists for that email, a password reset link has been sent."
  );
}

export async function resetPasswordAction(rawInput) {
  const validation = validateWithSchema(resetPasswordSchema, rawInput);
  if (!validation.ok) {
    return actionError(validation.error, validation.fieldErrors);
  }

  const supabase = await createClient();
  if (!supabase) {
    return actionError(
      "Supabase is not configured yet. Please add your project keys in .env.local."
    );
  }

  const { error } = await supabase.auth.updateUser({
    password: validation.data.password,
  });

  if (error) {
    return actionError(error.message || "Could not update password.");
  }

  revalidatePath("/", "layout");
  return actionSuccess(null, "Password updated successfully.");
}
