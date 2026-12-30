import { cacheLife } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";
import { siteConfig } from "@/config/site";

function getPublicClient() {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  return createSupabaseClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Fetch per-page SEO overrides from Supabase `seo_settings` and merge with defaults.
 * Uses a cookie-less public client so metadata generation stays compatible with Next.js 16 cacheComponents.
 */
export async function buildPageMetadata({
  path = "/",
  title,
  description,
  keywords = [],
  image = "/images/hero-ingredients.jpg",
  type = "website",
}) {
  "use cache";
  cacheLife("minutes");

  let override = null;
  try {
    const supabase = getPublicClient();
    if (supabase) {
      const { data } = await supabase
        .from("seo_settings")
        .select("*")
        .eq("page_path", path)
        .maybeSingle();
      override = data || null;
    }
  } catch {
    // Fallback gracefully to provided defaults
  }

  const finalTitle = override?.page_title || title;
  const finalDescription = override?.meta_description || description;
  const canonical = override?.canonical_url || `${siteConfig.url}${path}`;
  const ogImage = override?.og_image_url || `${siteConfig.url}${image}`;
  const finalKeywords = override?.keywords
    ? override.keywords.split(",").map((k) => k.trim())
    : keywords;

  return {
    title: finalTitle,
    description: finalDescription,
    ...(finalKeywords.length ? { keywords: finalKeywords } : {}),
    alternates: {
      canonical,
    },
    robots: {
      index: override ? Boolean(override.robots_index) : true,
      follow: override ? Boolean(override.robots_follow) : true,
    },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: canonical,
      siteName: siteConfig.name,
      type,
      images: [{ url: ogImage, alt: finalTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [ogImage],
    },
  };
}

export async function getPublicProductMetaBySlug(slug) {
  "use cache";
  cacheLife("minutes");

  const supabase = getPublicClient();
  if (!supabase || !slug) return null;
  const { data } = await supabase
    .from("products")
    .select("name, slug, short_description, meta_title, meta_description, product_images ( image_url, is_primary )")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data || null;
}

export async function getPublicSitemapProducts() {
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("products")
    .select("slug, updated_at")
    .eq("is_published", true);
  return data || [];
}
