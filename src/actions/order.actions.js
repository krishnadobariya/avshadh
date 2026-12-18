"use server";

import { revalidatePath } from "next/cache";
import { actionError, actionSuccess } from "@/lib/errors";
import { createOrder } from "@/services/orders.service";
import { retailOrderSchema, validateWithSchema } from "@/utils/validation";

/**
 * Server Action to validate and create a domestic retail order.
 */
export async function submitRetailOrder(rawInput) {
  const validation = validateWithSchema(retailOrderSchema, rawInput);
  if (!validation.ok) {
    return actionError(validation.error, validation.fieldErrors);
  }

  try {
    const order = await createOrder(validation.data);
    revalidatePath("/admin/orders");
    return actionSuccess(order, "Order placed successfully.");
  } catch (err) {
    return actionError(err);
  }
}
