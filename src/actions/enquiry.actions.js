"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { createWholesaleEnquiry } from "@/services/enquiries.service";
import { notifyEnquirySubmitted } from "@/actions/wholesale.actions";
import { validateWithSchema, wholesaleEnquirySchema } from "@/utils/validation";
import { checkRateLimit } from "@/lib/rate-limit";

/**
 * Server Action to validate and store a B2B wholesale or export enquiry.
 */
export async function submitWholesaleEnquiry(rawInput) {
  const validation = validateWithSchema(wholesaleEnquirySchema, rawInput);
  if (!validation.ok) {
    return actionError(validation.error, validation.fieldErrors);
  }

  const rl = checkRateLimit(`enquiry:${validation.data.email}`, { limit: 5, windowMs: 60_000 });
  if (!rl.allowed) {
    return actionError("Too many enquiry submissions. Please wait a minute and try again.");
  }

  try {
    const { user } = await getCurrentUser();
    const enquiry = await createWholesaleEnquiry(validation.data, user?.id || null);
    await notifyEnquirySubmitted(enquiry);
    revalidatePath("/admin/enquiries");
    revalidatePath("/wholesale/enquiries");
    return actionSuccess(
      enquiry,
      "Your bulk enquiry has been submitted. Our export & wholesale team will respond shortly."
    );
  } catch (err) {
    return actionError(err);
  }
}
