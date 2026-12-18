import { format } from "date-fns";
import slugify from "slugify";
import { CURRENCIES } from "@/config/constants";

/**
 * Format a numeric amount in the given currency (INR or USD).
 */
export function formatCurrency(amount, currencyCode = "INR") {
  const numeric = Number(amount ?? 0);
  const currency = CURRENCIES[currencyCode] || CURRENCIES.INR;

  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: currency.code,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numeric) ? numeric : 0);
}

/**
 * Format an ISO date string into a readable date.
 */
export function formatDate(dateInput, pattern = "dd MMM yyyy") {
  if (!dateInput) return "—";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, pattern);
}

/**
 * Generate a URL-safe slug from text.
 */
export function toSlug(text) {
  return slugify(String(text || ""), {
    lower: true,
    strict: true,
    trim: true,
  });
}
