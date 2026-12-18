export const CURRENCIES = {
  INR: { code: "INR", symbol: "₹", locale: "en-IN" },
  USD: { code: "USD", symbol: "$", locale: "en-US" },
};

export const UNITS = ["Gram", "Kilogram", "Metric Ton", "Pack", "Piece"];

export const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

export const ENQUIRY_STATUS = {
  NEW: "new",
  REVIEWING: "reviewing",
  QUOTED: "quoted",
  CLOSED: "closed",
};

export const ENQUIRY_TYPES = {
  DOMESTIC_B2B: "domestic_b2b",
  INTERNATIONAL_EXPORT: "international_export",
};

export const PRODUCT_CATEGORIES = [
  "Dehydrated Vegetable Powders",
  "Animal Feed & DDGS",
  "Spices & Botanicals",
  "Custom Bulk Blends",
];
