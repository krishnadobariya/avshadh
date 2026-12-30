import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { AppError, normalizeError } from "@/lib/errors";
import { ENQUIRY_STATUS } from "@/config/constants";

/**
 * Persist a B2B wholesale or international bulk enquiry to Supabase.
 */
export async function createWholesaleEnquiry(payload, userId = null) {
  const supabase = await createClient();
  if (!supabase) {
    throw new AppError(
      "Database is not configured yet. Please add Supabase credentials in .env.local.",
      { code: "SUPABASE_NOT_CONFIGURED", status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("enquiries")
    .insert({
      user_id: userId || null,
      company_name: payload.companyName,
      contact_name: payload.contactName,
      email: payload.email,
      phone: payload.phone,
      country: payload.country,
      enquiry_type: payload.enquiryType,
      product_interest: payload.productInterest,
      quantity: payload.quantityMt,
      unit: payload.unit || "Metric Ton",
      packaging_requirement: payload.packagingRequirement || null,
      destination_location: payload.destinationLocation || null,
      incoterm: payload.incoterm || null,
      message: payload.message || null,
      status: ENQUIRY_STATUS.NEW,
    })
    .select()
    .single();

  if (error) {
    throw new AppError(error.message || "Failed to save enquiry.", {
      code: error.code || "DB_ERROR",
      status: 500,
      cause: error,
    });
  }

  return data;
}

/**
 * Fetch wholesale enquiries for the admin dashboard.
 */
export async function getWholesaleEnquiries() {
  const supabase = await createClient();
  if (!supabase) {
    return { data: [], error: null, isConfigured: false };
  }

  try {
    const { data, error } = await supabase
      .from("enquiries")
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

export async function getEnquiryByIdAdmin(id) {
  const admin = createAdminClient();
  const supabase = admin || (await createClient());
  if (!supabase) return { data: null, error: null, isConfigured: false };

  let { data, error } = await supabase
    .from("enquiries")
    .select("*, quotations ( *, quotation_items ( * ), quotation_messages ( * ) )")
    .eq("id", id)
    .maybeSingle();

  if (error && String(error.message || "").includes("quotation_messages")) {
    ({ data, error } = await supabase
      .from("enquiries")
      .select("*, quotations ( *, quotation_items ( * ) )")
      .eq("id", id)
      .maybeSingle());
  }

  if (error) return { data: null, error: normalizeError(error), isConfigured: true };
  return { data: data || null, error: null, isConfigured: true };
}

export async function getBuyerEnquiries(userId) {
  const supabase = await createClient();
  if (!supabase) return { data: [], error: null };

  const { data, error } = await supabase
    .from("enquiries")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { data: [], error: normalizeError(error) };
  return { data: data || [], error: null };
}

export async function getBuyerQuotations(userId, userEmail = "") {
  const admin = createAdminClient();
  const supabase = admin || (await createClient());
  if (!supabase) return { data: [], error: null };

  const buildQuery = (withMessages) => {
    let query = supabase
      .from("quotations")
      .select(
        withMessages
          ? "*, quotation_items ( * ), quotation_messages ( * )"
          : "*, quotation_items ( * )"
      )
      .order("created_at", { ascending: false });

    if (userId && userEmail) {
      query = query.or(`user_id.eq.${userId},buyer_email.ilike.${userEmail}`);
    } else if (userId) {
      query = query.eq("user_id", userId);
    } else if (userEmail) {
      query = query.ilike("buyer_email", userEmail);
    }
    return query;
  };

  let { data, error } = await buildQuery(true);
  if (error && String(error.message || "").includes("quotation_messages")) {
    ({ data, error } = await buildQuery(false));
  }

  if (error) return { data: [], error: normalizeError(error) };
  return { data: data || [], error: null };
}
