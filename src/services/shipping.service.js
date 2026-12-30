import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";

const DEFAULT_SHIPPING_CONFIG = {
  shippingFee: 0,
  freeShippingThreshold: 0,
};

function getPublicClient() {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  return createSupabaseClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Fetch admin-configured shipping settings from `site_settings`.
 * Defaults to 0 shipping charge when not configured.
 */
export async function getShippingConfig() {
  try {
    const supabase = getPublicClient();
    if (!supabase) return DEFAULT_SHIPPING_CONFIG;

    const { data, error } = await supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "shipping_config")
      .maybeSingle();

    if (error || !data?.setting_value) {
      return DEFAULT_SHIPPING_CONFIG;
    }

    const raw = data.setting_value;
    const shippingFee = Math.max(0, Number(raw.shippingFee || 0));
    const freeShippingThreshold = Math.max(
      0,
      Number(raw.freeShippingThreshold || 0)
    );

    return {
      shippingFee: Number.isFinite(shippingFee) ? shippingFee : 0,
      freeShippingThreshold: Number.isFinite(freeShippingThreshold)
        ? freeShippingThreshold
        : 0,
    };
  } catch {
    return DEFAULT_SHIPPING_CONFIG;
  }
}

export function calculateShippingAmount(subtotal, config = DEFAULT_SHIPPING_CONFIG) {
  const fee = Math.max(0, Number(config?.shippingFee || 0));
  const threshold = Math.max(0, Number(config?.freeShippingThreshold || 0));

  if (fee <= 0) return 0;
  if (threshold > 0 && Number(subtotal || 0) >= threshold) return 0;
  return fee;
}
