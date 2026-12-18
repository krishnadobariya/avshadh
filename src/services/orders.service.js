import { createClient } from "@/lib/supabase/server";
import { AppError, normalizeError } from "@/lib/errors";
import { ORDER_STATUS } from "@/config/constants";

function generateOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AVS-${stamp}-${rand}`;
}

/**
 * Create a B2C retail order in Supabase.
 */
export async function createOrder(payload) {
  const supabase = await createClient();
  if (!supabase) {
    throw new AppError(
      "Database is not configured yet. Please add Supabase credentials in .env.local.",
      { code: "SUPABASE_NOT_CONFIGURED", status: 503 }
    );
  }

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      order_number: generateOrderNumber(),
      customer_name: payload.customerName,
      customer_email: payload.email,
      customer_phone: payload.phone,
      shipping_address: {
        line1: payload.addressLine1,
        city: payload.city,
        state: payload.state,
        postalCode: payload.postalCode,
        country: payload.country,
      },
      order_channel: "b2c",
      status: ORDER_STATUS.PENDING,
    })
    .select()
    .single();

  if (error) {
    throw new AppError(error.message || "Failed to create order.", {
      code: error.code || "DB_ERROR",
      status: 500,
      cause: error,
    });
  }

  return order;
}

/**
 * Fetch retail orders for the admin dashboard or authenticated user.
 */
export async function getOrders() {
  const supabase = await createClient();
  if (!supabase) {
    return { data: [], error: null, isConfigured: false };
  }

  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return { data: [], error: normalizeError(error), isConfigured: true };
    }

    return { data: data || [], error: null, isConfigured: true };
  } catch (err) {
    return { data: [], error: normalizeError(err), isConfigured: true };
  }
}
