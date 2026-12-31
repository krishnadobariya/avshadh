import { z } from "zod";
import { ENQUIRY_TYPES } from "@/config/constants";

export const wholesaleEnquirySchema = z.object({
  customerSegment: z.enum(["b2b", "b2c"]).optional().default("b2b"),
  companyName: z.string().trim().optional().default(""),
  contactName: z.string().trim().min(2, "Contact person name is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(7, "Valid phone/WhatsApp number is required"),
  country: z.string().trim().min(2, "Country is required"),
  enquiryType: z.enum([
    ENQUIRY_TYPES.DOMESTIC_B2B,
    ENQUIRY_TYPES.INTERNATIONAL_EXPORT,
  ]),
  productInterest: z.string().trim().min(2, "Please specify the product"),
  quantityMt: z.coerce
    .number()
    .positive("Quantity must be greater than 0"),
  unit: z.enum(["Kilogram", "Metric Ton"]).default("Metric Ton"),
  packagingRequirement: z.string().trim().optional().default(""),
  destinationLocation: z.string().trim().optional().default(""),
  incoterm: z.string().trim().optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
});

export const retailOrderItemSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export const retailOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(10, "Valid phone number is required"),
  addressLine1: z.string().trim().min(5, "Shipping address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postalCode: z.string().trim().min(4, "Postal code is required"),
  country: z.string().trim().default("India"),
  items: z.array(retailOrderItemSchema).min(1, "Cart cannot be empty"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const retailRegisterSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  companyName: z.string().trim().optional().or(z.literal("")),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(10, "Valid phone number is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const wholesaleRegisterSchema = z.object({
  contactName: z.string().trim().min(2, "Contact person name is required"),
  companyName: z.string().trim().min(2, "Company name is required"),
  email: z.string().trim().email("Valid business email is required"),
  phone: z.string().trim().min(7, "Valid phone number is required"),
  country: z.string().trim().min(2, "Country is required"),
  businessType: z.string().trim().min(2, "Business type is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email address is required"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * Validate input against a Zod schema and return a structured result.
 */
export function validateWithSchema(schema, data) {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      error: "Validation failed. Please check the highlighted fields.",
      fieldErrors,
    };
  }
  return { ok: true, data: parsed.data };
}
