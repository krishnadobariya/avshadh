"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { actionError, actionSuccess } from "@/lib/errors";
import { siteConfig } from "@/config/site";
import { getEmailConfig, sendEmail } from "@/lib/email/mailer";
import {
  adminNewCustomerTemplate,
  customerRegistrationTemplate,
  emailVerificationTemplate,
  passwordResetSuccessTemplate,
  passwordResetTemplate,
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

async function checkDuplicateAccount(supabase, { email, phone }) {
  const client = createAdminClient() || supabase;
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedPhone = phone?.trim();

  if (normalizedEmail) {
    const { data: existingEmail } = await client
      .from("profiles")
      .select("id")
      .ilike("email", normalizedEmail)
      .limit(1)
      .maybeSingle();

    if (existingEmail) {
      return "An account with this email address already exists. Please log in instead.";
    }
  }

  if (normalizedPhone) {
    const { data: existingPhone } = await client
      .from("profiles")
      .select("id")
      .eq("phone", normalizedPhone)
      .limit(1)
      .maybeSingle();

    if (existingPhone) {
      return "An account with this mobile number already exists. Please use a different number or log in.";
    }
  }

  return null;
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

  const duplicateError = await checkDuplicateAccount(supabase, {
    email: validation.data.email,
    phone: validation.data.phone,
  });
  if (duplicateError) {
    return actionError(duplicateError);
  }

  const admin = createAdminClient();
  const { adminEmail, isConfigured: isMailerConfigured } = getEmailConfig();
  const userMetadata = {
    account_type: "customer",
    full_name: validation.data.fullName,
    ...(validation.data.companyName
      ? { company_name: validation.data.companyName }
      : {}),
    phone: validation.data.phone,
    country: "India",
  };

  let needsEmailConfirmation = true;

  if (admin && isMailerConfigured) {
    const { data: linkData, error: linkError } =
      await admin.auth.admin.generateLink({
        type: "signup",
        email: validation.data.email,
        password: validation.data.password,
        options: {
          redirectTo: `${siteConfig.url}/auth/callback?next=/account`,
          data: userMetadata,
        },
      });

    if (linkError) {
      const msg = linkError.message || "Registration failed.";
      if (msg.toLowerCase().includes("already")) {
        return actionError(
          "An account with this email address already exists. Please log in instead."
        );
      }
      return actionError(msg);
    }

    revalidatePath("/", "layout");

    const verifyUrl = linkData?.properties?.action_link;
    await Promise.allSettled([
      sendEmail({
        to: validation.data.email,
        ...(verifyUrl
          ? emailVerificationTemplate({
              name: validation.data.fullName,
              verifyUrl,
            })
          : customerRegistrationTemplate({
              name: validation.data.fullName,
              accountType: "Retail Customer",
              email: validation.data.email,
            })),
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

    return actionSuccess(
      { needsEmailConfirmation: true },
      "Account created! Please check your email from AVSHDH ORGANICS to confirm your address."
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email: validation.data.email,
    password: validation.data.password,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback?next=/account`,
      data: userMetadata,
    },
  });

  if (error) {
    return actionError(error.message || "Registration failed.");
  }

  if (data?.user?.identities?.length === 0) {
    return actionError(
      "An account with this email address already exists. Please log in instead."
    );
  }

  revalidatePath("/", "layout");

  await Promise.allSettled([
    sendEmail({
      to: validation.data.email,
      ...customerRegistrationTemplate({
        name: validation.data.fullName,
        accountType: "Retail Customer",
        email: validation.data.email,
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

  needsEmailConfirmation = !data.session;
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

  const duplicateError = await checkDuplicateAccount(supabase, {
    email: validation.data.email,
    phone: validation.data.phone,
  });
  if (duplicateError) {
    return actionError(duplicateError);
  }

  const admin = createAdminClient();
  const { adminEmail, isConfigured: isMailerConfigured } = getEmailConfig();
  const userMetadata = {
    account_type: "b2b_buyer",
    full_name: validation.data.contactName,
    company_name: validation.data.companyName,
    phone: validation.data.phone,
    country: validation.data.country,
    business_type: validation.data.businessType,
  };

  if (admin && isMailerConfigured) {
    const { data: linkData, error: linkError } =
      await admin.auth.admin.generateLink({
        type: "signup",
        email: validation.data.email,
        password: validation.data.password,
        options: {
          redirectTo: `${siteConfig.url}/auth/callback?next=/account`,
          data: userMetadata,
        },
      });

    if (linkError) {
      const msg = linkError.message || "Wholesale registration failed.";
      if (msg.toLowerCase().includes("already")) {
        return actionError(
          "An account with this email address already exists. Please log in instead."
        );
      }
      return actionError(msg);
    }

    revalidatePath("/", "layout");

    const verifyUrl = linkData?.properties?.action_link;
    await Promise.allSettled([
      sendEmail({
        to: validation.data.email,
        ...(verifyUrl
          ? emailVerificationTemplate({
              name: validation.data.contactName,
              verifyUrl,
            })
          : customerRegistrationTemplate({
              name: validation.data.contactName,
              accountType: "Wholesale Buyer",
              email: validation.data.email,
            })),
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

    return actionSuccess(
      { needsEmailConfirmation: true },
      "Wholesale account created! Please check your email from AVSHDH ORGANICS to confirm your address."
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email: validation.data.email,
    password: validation.data.password,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback?next=/account`,
      data: userMetadata,
    },
  });

  if (error) {
    return actionError(error.message || "Wholesale registration failed.");
  }

  if (data?.user?.identities?.length === 0) {
    return actionError(
      "An account with this email address already exists. Please log in instead."
    );
  }

  revalidatePath("/", "layout");

  await Promise.allSettled([
    sendEmail({
      to: validation.data.email,
      ...customerRegistrationTemplate({
        name: validation.data.contactName,
        accountType: "Wholesale Buyer",
        email: validation.data.email,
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

  const redirectTo = `${siteConfig.url}/auth/callback?next=/reset-password`;
  const { isConfigured: isMailerConfigured } = getEmailConfig();
  const admin = createAdminClient();

  if (admin && isMailerConfigured) {
    const { data: linkData, error: linkError } =
      await admin.auth.admin.generateLink({
        type: "recovery",
        email: validation.data.email,
        options: { redirectTo },
      });

    if (!linkError && linkData?.properties?.action_link) {
      await sendEmail({
        to: validation.data.email,
        ...passwordResetTemplate({
          resetUrl: linkData.properties.action_link,
          email: validation.data.email,
        }),
      });
    }

    return actionSuccess(
      null,
      "If an account exists for that email, a password reset link has been sent."
    );
  }

  const { error } = await supabase.auth.resetPasswordForEmail(
    validation.data.email,
    { redirectTo }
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

  const { data: userData } = await supabase.auth.getUser();
  if (userData?.user?.email) {
    await sendEmail({
      to: userData.user.email,
      ...passwordResetSuccessTemplate({ email: userData.user.email }),
    });
  }

  revalidatePath("/", "layout");
  return actionSuccess(null, "Password updated successfully.");
}
