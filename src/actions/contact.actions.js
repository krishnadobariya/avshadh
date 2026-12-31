"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { getEmailConfig, sendEmail } from "@/lib/email/mailer";
import { adminNewContactMessageTemplate } from "@/lib/email/templates";
import { checkRateLimit } from "@/lib/rate-limit";

export async function submitContactMessageAction(payload) {
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim();
  const phone = String(payload.phone || "").trim();
  const subject = String(payload.subject || "").trim();
  const message = String(payload.message || "").trim();

  if (name.length < 2 || !email.includes("@") || message.length < 5) {
    return actionError("Please provide your name, a valid email, and a message.");
  }

  const rl = checkRateLimit(`contact:${email}`, { limit: 5, windowMs: 60_000 });
  if (!rl.allowed) {
    return actionError("Too many messages sent. Please wait a minute.");
  }

  const supabase = createAdminClient() || (await createClient());
  if (!supabase) {
    return actionError("Supabase is not configured.");
  }

  const { error } = await supabase.from("contact_messages").insert({
    name,
    email,
    phone: phone || null,
    subject: subject || null,
    message,
    status: "new",
  });

  if (error) return actionError(error);

  const { adminEmail } = getEmailConfig();
  await sendEmail({
    to: adminEmail,
    replyTo: email,
    ...adminNewContactMessageTemplate({ name, email, subject, message }),
  });

  revalidatePath("/admin/support");
  return actionSuccess(null, "Thank you! Your message has been received.");
}

export async function updateContactMessageStatusAction({ id, status }) {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const admin = createAdminClient();
  if (!admin) return actionError("Supabase admin client not configured.");

  const { error } = await admin
    .from("contact_messages")
    .update({ status: status || "replied" })
    .eq("id", id);

  if (error) return actionError(error.message);

  revalidatePath("/admin/support");
  return actionSuccess(null, "Contact message updated.");
}
