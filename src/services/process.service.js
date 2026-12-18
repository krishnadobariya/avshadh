import { createClient } from "@/lib/supabase/server";
import { normalizeError } from "@/lib/errors";

export async function getProcessCategories() {
  const supabase = await createClient();
  if (!supabase) return { data: [], error: null, isConfigured: false };

  try {
    const { data, error } = await supabase
      .from("process_categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) return { data: [], error: normalizeError(error), isConfigured: true };
    return { data: data || [], error: null, isConfigured: true };
  } catch (err) {
    return { data: [], error: normalizeError(err), isConfigured: true };
  }
}

export async function getPublishedProcessVideos() {
  const supabase = await createClient();
  if (!supabase) return { data: [], error: null, isConfigured: false };

  try {
    const { data, error } = await supabase
      .from("process_videos")
      .select("*, process_categories ( id, name, slug )")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return { data: [], error: normalizeError(error), isConfigured: true };
    return { data: data || [], error: null, isConfigured: true };
  } catch (err) {
    return { data: [], error: normalizeError(err), isConfigured: true };
  }
}

export async function getAllProcessVideosAdmin() {
  const supabase = await createClient();
  if (!supabase) return { data: [], error: null, isConfigured: false };

  try {
    const { data, error } = await supabase
      .from("process_videos")
      .select("*, process_categories ( id, name, slug )")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return { data: [], error: normalizeError(error), isConfigured: true };
    return { data: data || [], error: null, isConfigured: true };
  } catch (err) {
    return { data: [], error: normalizeError(err), isConfigured: true };
  }
}
