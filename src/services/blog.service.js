import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

function getPublicClient() {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  return createSupabaseClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mapRowToPost(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    readTime: row.read_time || "4 min read",
    coverImage: row.cover_image || "",
    relatedProductSlug: row.related_product_slug || "",
    relatedProductLabel: row.related_product_label || "Explore Our Products",
    sections: Array.isArray(row.sections) ? row.sections : [],
    isPublished: Boolean(row.is_published),
    publishedAt: row.published_at || "",
  };
}

/**
 * Fetch published blog posts strictly from Supabase `public.blog_posts`.
 */
export async function getPublishedBlogPosts() {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data.map(mapRowToPost);
  } catch {
    return [];
  }
}

export async function getPublishedBlogPostBySlug(slug) {
  if (!slug) return null;
  try {
    const supabase = getPublicClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) return null;
    return mapRowToPost(data);
  } catch {
    return null;
  }
}

export async function getAdminBlogPosts() {
  const supabase = await createClient();
  if (!supabase) {
    return { posts: [], isConfigured: false, tableMissing: false, errorMessage: null };
  }

  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .order("published_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    const msg = String(error.message || "");
    const tableMissing =
      error.code === "42P01" ||
      error.code === "PGRST205" ||
      msg.includes("does not exist") ||
      msg.includes("Could not find the table");
    return {
      posts: [],
      isConfigured: true,
      tableMissing,
      errorMessage: tableMissing ? null : msg,
    };
  }

  return {
    posts: (data || []).map(mapRowToPost),
    isConfigured: true,
    tableMissing: false,
    errorMessage: null,
  };
}
