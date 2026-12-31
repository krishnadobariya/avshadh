import { createClient } from "@/lib/supabase/server";
import { normalizeError } from "@/lib/errors";

async function getProductDetailSections(supabase, productId) {
  if (!supabase || !productId) return null;
  const { data } = await supabase
    .from("site_settings")
    .select("setting_value")
    .eq("setting_key", `product_details:${productId}`)
    .maybeSingle();
  return data?.setting_value || null;
}

function mapProductRecord(row) {
  const images = Array.isArray(row.product_images)
    ? [...row.product_images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    : [];
  const primaryImage =
    images.find((img) => img.is_primary) || images[0] || null;
  const variants = Array.isArray(row.product_variants)
    ? row.product_variants
        .filter((v) => v.is_active)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    : [];
  const firstVariant = variants[0] || null;
  const specifications = Array.isArray(row.product_specifications)
    ? [...row.product_specifications].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      )
    : [];
  const documents = Array.isArray(row.documents) ? row.documents : [];

  return {
    ...row,
    category: row.categories?.name || null,
    category_slug: row.categories?.slug || null,
    images,
    image_url: primaryImage?.image_url || null,
    retail_price: firstVariant ? Number(firstVariant.b2c_price) : null,
    currency: firstVariant?.currency || "INR",
    unit: firstVariant?.unit || row.b2b_min_order_unit || "Pack",
    moq: row.b2b_min_order_qty
      ? `${row.b2b_min_order_qty} ${row.b2b_min_order_unit || "Metric Ton"}`
      : null,
    variants,
    pricing_tiers: Array.isArray(row.pricing_tiers)
      ? row.pricing_tiers.filter((t) => t.is_active)
      : [],
    specifications,
    documents,
  };
}

export async function getCategories({ includeInactive = false } = {}) {
  const supabase = await createClient();
  if (!supabase) {
    return { data: [], error: null, isConfigured: false };
  }

  try {
    let query = supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error) {
      return { data: [], error: normalizeError(error), isConfigured: true };
    }
    return { data: data || [], error: null, isConfigured: true };
  } catch (err) {
    return { data: [], error: normalizeError(err), isConfigured: true };
  }
}

/**
 * Fetch published products from Supabase with optional categorySlug, search, and channel filters.
 * Never returns hardcoded fallback products.
 */
export async function getProducts({ categorySlug, search, channel, sort = "newest" } = {}) {
  const supabase = await createClient();
  if (!supabase) {
    return { data: [], error: null, isConfigured: false };
  }

  try {
    let query = supabase
      .from("products")
      .select(
        `
        *,
        categories ( name, slug ),
        product_images ( id, image_url, alt_text, is_primary, sort_order ),
        product_variants ( id, label, sku, pack_size, unit, b2c_price, compare_at_price, currency, is_active, sort_order ),
        pricing_tiers ( id, min_qty, max_qty, unit, price_per_unit, currency, incoterm, is_active )
      `
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (channel === "retail") {
      query = query.eq("is_b2c_enabled", true);
    } else if (channel === "wholesale") {
      query = query.eq("is_b2b_enabled", true);
    }

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      return { data: [], error: normalizeError(error), isConfigured: true };
    }

    let mapped = (data || []).map(mapProductRecord);
    if (categorySlug) {
      mapped = mapped.filter((p) => p.category_slug === categorySlug);
    }

    if (sort === "price_asc") {
      mapped.sort((a, b) => (a.retail_price ?? 0) - (b.retail_price ?? 0));
    } else if (sort === "price_desc") {
      mapped.sort((a, b) => (b.retail_price ?? 0) - (a.retail_price ?? 0));
    } else if (sort === "name_asc") {
      mapped.sort((a, b) => a.name.localeCompare(b.name));
    }

    return { data: mapped, error: null, isConfigured: true };
  } catch (err) {
    return { data: [], error: normalizeError(err), isConfigured: true };
  }
}

/**
 * Fetch a single published product by its slug.
 */
export async function getProductBySlug(slug) {
  if (!slug) {
    return { data: null, error: null, isConfigured: true };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { data: null, error: null, isConfigured: false };
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        categories ( name, slug ),
        product_images ( id, image_url, alt_text, is_primary, sort_order ),
        product_variants ( id, label, sku, pack_size, unit, b2c_price, compare_at_price, currency, is_active, sort_order ),
        product_specifications ( id, spec_key, spec_value, unit, sort_order ),
        pricing_tiers ( id, min_qty, max_qty, unit, price_per_unit, currency, incoterm, is_active ),
        documents ( id, title, slug, document_type, file_url, is_public ),
        reviews ( id, author_name, rating, title, comment, is_approved, created_at )
      `
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      return { data: null, error: normalizeError(error), isConfigured: true };
    }

    if (!data) {
      return { data: null, error: null, isConfigured: true };
    }

    const detailSections = await getProductDetailSections(supabase, data.id);
    const mapped = mapProductRecord(data);
    mapped.detail_sections = detailSections;

    return {
      data: mapped,
      error: null,
      isConfigured: true,
    };
  } catch (err) {
    return { data: null, error: normalizeError(err), isConfigured: true };
  }
}

/**
 * Admin: Fetch all products (published and drafts).
 */
export async function getAllProductsAdmin() {
  const supabase = await createClient();
  if (!supabase) {
    return { data: [], error: null, isConfigured: false };
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        categories ( name, slug ),
        product_images ( id, image_url, is_primary ),
        product_variants ( id, b2c_price, unit, is_active )
      `
      )
      .order("created_at", { ascending: false });

    if (error) {
      return { data: [], error: normalizeError(error), isConfigured: true };
    }

    return {
      data: (data || []).map(mapProductRecord),
      error: null,
      isConfigured: true,
    };
  } catch (err) {
    return { data: [], error: normalizeError(err), isConfigured: true };
  }
}

/**
 * Admin: Fetch a single product with all relations by ID.
 */
export async function getProductByIdAdmin(id) {
  const supabase = await createClient();
  if (!supabase) {
    return { data: null, error: null, isConfigured: false };
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        categories ( id, name, slug ),
        product_images ( id, image_url, alt_text, is_primary, sort_order ),
        product_variants ( id, label, sku, pack_size, unit, b2c_price, compare_at_price, currency, is_active, sort_order ),
        product_specifications ( id, spec_key, spec_value, unit, sort_order ),
        pricing_tiers ( id, min_qty, max_qty, unit, price_per_unit, currency, incoterm, is_active ),
        documents ( id, title, slug, document_type, file_url, is_public ),
        reviews ( id, author_name, rating, title, comment, is_approved, created_at )
      `
      )
      .eq("id", id)
      .maybeSingle();

    if (error) {
      return { data: null, error: normalizeError(error), isConfigured: true };
    }

    if (!data) {
      return { data: null, error: null, isConfigured: true };
    }

    const detailSections = await getProductDetailSections(supabase, data.id);
    return {
      data: { ...data, detail_sections: detailSections },
      error: null,
      isConfigured: true,
    };
  } catch (err) {
    return { data: null, error: normalizeError(err), isConfigured: true };
  }
}
