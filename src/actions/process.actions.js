"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { toSlug } from "@/utils/format";
import { validateUploadedFile } from "@/lib/upload";

function revalidateProcessPaths() {
  revalidatePath("/our-process");
  revalidatePath("/process");
  revalidatePath("/admin/process-videos");
}

export async function createProcessVideoAction(formData) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const categoryId = String(formData.get("processCategoryId") || "") || null;
  const sourceType = String(formData.get("sourceType") || "upload");
  const sortOrder = Number(formData.get("sortOrder")) || 0;
  const isIllustrative = formData.get("isIllustrative") === "true";
  const isPublished = formData.get("isPublished") === "true";

  if (title.length < 2) {
    return actionError("Video title is required.");
  }

  let videoUrl = String(formData.get("videoUrl") || "").trim();
  const videoFile = formData.get("videoFile");

  if (sourceType === "upload" && videoFile && typeof videoFile === "object" && videoFile.size > 0) {
    const check = validateUploadedFile(videoFile, "video");
    if (!check.ok) return actionError(check.error);
    const path = `videos/${Date.now()}-${toSlug(title)}.${check.ext}`;
    const { error: uploadErr } = await supabase.storage
      .from("process-media")
      .upload(path, videoFile, { upsert: true });
    if (uploadErr) return actionError(uploadErr);

    const { data: urlData } = supabase.storage
      .from("process-media")
      .getPublicUrl(path);
    videoUrl = urlData.publicUrl;
  }

  if (!videoUrl) {
    return actionError("Please upload a video file or provide a YouTube/Vimeo URL.");
  }

  let thumbnailUrl = String(formData.get("thumbnailUrl") || "").trim() || null;
  const thumbFile = formData.get("thumbnailFile");

  if (thumbFile && typeof thumbFile === "object" && thumbFile.size > 0) {
    const check = validateUploadedFile(thumbFile, "image");
    if (!check.ok) return actionError(check.error);
    const path = `thumbnails/${Date.now()}-${toSlug(title)}.${check.ext}`;
    const { error: thumbErr } = await supabase.storage
      .from("process-media")
      .upload(path, thumbFile, { upsert: true });
    if (thumbErr) return actionError(thumbErr);

    const { data: urlData } = supabase.storage
      .from("process-media")
      .getPublicUrl(path);
    thumbnailUrl = urlData.publicUrl;
  }

  const { data, error } = await supabase
    .from("process_videos")
    .insert({
      process_category_id: categoryId,
      title,
      slug: `${toSlug(title)}-${Date.now().toString(36)}`,
      description: description || null,
      video_url: videoUrl,
      thumbnail_url: thumbnailUrl,
      source_type: ["upload", "youtube", "vimeo"].includes(sourceType)
        ? sourceType
        : "upload",
      sort_order: sortOrder,
      is_illustrative: isIllustrative,
      is_published: isPublished,
    })
    .select()
    .single();

  if (error) return actionError(error);
  revalidateProcessPaths();
  return actionSuccess(data, "Process video saved.");
}

export async function toggleProcessVideoPublishAction(id, isPublished) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data, error } = await supabase
    .from("process_videos")
    .update({ is_published: Boolean(isPublished) })
    .eq("id", id)
    .select()
    .single();

  if (error) return actionError(error);
  revalidateProcessPaths();
  return actionSuccess(
    data,
    data.is_published ? "Video published." : "Video unpublished."
  );
}

export async function updateProcessVideoOrderAction(id, sortOrder) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase
    .from("process_videos")
    .update({ sort_order: Number(sortOrder) || 0 })
    .eq("id", id);

  if (error) return actionError(error);
  revalidateProcessPaths();
  return actionSuccess(null, "Sequence updated.");
}

export async function deleteProcessVideoAction(id) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase.from("process_videos").delete().eq("id", id);
  if (error) return actionError(error);
  revalidateProcessPaths();
  return actionSuccess(null, "Video deleted.");
}
