import { Resend } from "resend";
import { siteConfig } from "@/config/site";

export function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY || "";
  const from =
    process.env.EMAIL_FROM || "AVSHDH ORGANICS <onboarding@resend.dev>";
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL || siteConfig.contact.email;

  return {
    apiKey,
    from,
    adminEmail,
    isConfigured: Boolean(apiKey),
  };
}

/**
 * Send an email via Resend.
 * Never claims delivery unless Resend confirms a message ID without error.
 */
export async function sendEmail({ to, subject, html, text }) {
  const { apiKey, from, isConfigured } = getEmailConfig();
  if (!isConfigured) {
    return {
      sent: false,
      error: "RESEND_API_KEY is not configured.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text,
    });

    if (error || !data?.id) {
      return {
        sent: false,
        error: error?.message || "Email provider did not confirm delivery.",
      };
    }

    return { sent: true, id: data.id, error: null };
  } catch (err) {
    return {
      sent: false,
      error: err?.message || "Failed to send email.",
    };
  }
}
