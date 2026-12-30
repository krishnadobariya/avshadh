import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

let cachedTransporter = null;
let cachedKey = "";

export function getEmailConfig() {
  const host = (process.env.SMTP_HOST || "").trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const from =
    (process.env.EMAIL_FROM || "").trim() ||
    (user ? `${siteConfig.name} <${user}>` : `${siteConfig.name} <${siteConfig.contact.email}>`);
  const adminEmail =
    (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim() ||
    user ||
    siteConfig.contact.email;

  return {
    host,
    port,
    secure,
    user,
    pass,
    from,
    adminEmail,
    isConfigured: Boolean(host && user && pass),
  };
}

function getTransporter(config) {
  const configKey = `${config.host}:${config.port}:${config.secure}:${config.user}:${config.pass}`;
  if (cachedTransporter && cachedKey === configKey) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
  cachedKey = configKey;
  return cachedTransporter;
}

/**
 * Send an email via Nodemailer SMTP.
 * Never throws; returns { sent, id, error }.
 */
export async function sendEmail({ to, subject, html, text, replyTo }) {
  const config = getEmailConfig();
  if (!config.isConfigured) {
    return {
      sent: false,
      error: "SMTP_HOST, SMTP_USER, and SMTP_PASS are not configured.",
    };
  }

  const recipients = (Array.isArray(to) ? to : [to])
    .map((r) => String(r || "").trim())
    .filter(Boolean);

  if (recipients.length === 0) {
    return {
      sent: false,
      error: "No recipient email address provided.",
    };
  }

  try {
    const transporter = getTransporter(config);
    const info = await transporter.sendMail({
      from: config.from,
      to: recipients.join(", "),
      ...(replyTo ? { replyTo } : {}),
      subject,
      html,
      text,
    });

    return {
      sent: true,
      id: info?.messageId || "sent",
      error: null,
    };
  } catch (err) {
    console.error("[Mailer Error]", err?.message || err);
    return {
      sent: false,
      error: err?.message || "Failed to send email.",
    };
  }
}
