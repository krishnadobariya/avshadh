"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { actionError, actionSuccess } from "@/lib/errors";
import { BLOG_POSTS } from "@/config/blog-posts";
import { toSlug } from "@/utils/format";
import { validateUploadedFile } from "@/lib/upload";

function revalidateBlogRoutes(slug) {
  revalidatePath("/blog");
  revalidatePath("/admin/blog");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/blog/${slug}`);
}

export async function createBlogPostAction(formData) {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const category = String(formData.get("category") || "Dehydrated Powders").trim();
  const readTime = String(formData.get("readTime") || "4 min read").trim();
  const relatedProductSlug = String(formData.get("relatedProductSlug") || "").trim();
  const relatedProductLabel =
    String(formData.get("relatedProductLabel") || "").trim() || "View Product";
  const bodyHeading =
    String(formData.get("bodyHeading") || "").trim() || "Overview & Key Insights";
  const bodyText = String(formData.get("bodyText") || "").trim();
  const bulletsRaw = String(formData.get("bullets") || "").trim();
  const isPublished = formData.get("isPublished") === "true";

  const coverFile = formData.get("coverFile");
  let coverImage = String(formData.get("coverImageUrl") || "").trim();

  if (!title || !excerpt || !bodyText) {
    return actionError("Title, excerpt, and article content are required.");
  }

  if (coverFile && typeof coverFile === "object" && coverFile.size > 0) {
    const check = validateUploadedFile(coverFile, "image");
    if (!check.ok) return actionError(check.error);

    const path = `blog/${Date.now()}.${check.ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, coverFile, { upsert: true });

    if (uploadError) return actionError(uploadError.message);

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(path);
    coverImage = publicUrlData.publicUrl;
  }

  if (!coverImage) {
    return actionError("Please upload a cover image or provide an image URL.");
  }

  const baseSlug =
    toSlug(String(formData.get("slug") || title)) || `post-${Date.now()}`;
  const bullets = bulletsRaw
    ? bulletsRaw
        .split("\n")
        .map((b) => b.trim())
        .filter(Boolean)
    : [];

  const sections = [
    {
      heading: bodyHeading,
      body: bodyText,
      ...(bullets.length ? { bullets } : {}),
    },
  ];

  const { data, error } = await supabase
    .from("blog_posts")
    .insert({
      slug: baseSlug,
      title,
      excerpt,
      category,
      read_time: readTime,
      cover_image: coverImage,
      related_product_slug: relatedProductSlug || null,
      related_product_label: relatedProductLabel,
      sections,
      is_published: isPublished,
    })
    .select("slug")
    .single();

  if (error) {
    if (error.code === "23505") {
      return actionError("A blog post with this slug already exists.");
    }
    return actionError(error.message);
  }

  revalidateBlogRoutes(data?.slug);
  return actionSuccess("Blog post published.", { slug: data?.slug });
}

export async function updateBlogPostAction(formData) {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const id = String(formData.get("id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const category = String(formData.get("category") || "Dehydrated Powders").trim();
  const readTime = String(formData.get("readTime") || "4 min read").trim();
  const relatedProductSlug = String(formData.get("relatedProductSlug") || "").trim();
  const relatedProductLabel =
    String(formData.get("relatedProductLabel") || "").trim() || "View Product";
  const bodyHeading =
    String(formData.get("bodyHeading") || "").trim() || "Overview & Key Insights";
  const bodyText = String(formData.get("bodyText") || "").trim();
  const bulletsRaw = String(formData.get("bullets") || "").trim();
  const isPublished = formData.get("isPublished") === "true";

  const coverFile = formData.get("coverFile");
  let coverImage = String(formData.get("coverImageUrl") || "").trim();

  if (!id || !title || !excerpt || !bodyText) {
    return actionError("Title, excerpt, and article content are required.");
  }

  if (coverFile && typeof coverFile === "object" && coverFile.size > 0) {
    const check = validateUploadedFile(coverFile, "image");
    if (!check.ok) return actionError(check.error);

    const path = `blog/${Date.now()}.${check.ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, coverFile, { upsert: true });

    if (uploadError) return actionError(uploadError.message);

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(path);
    coverImage = publicUrlData.publicUrl;
  }

  const bullets = bulletsRaw
    ? bulletsRaw
        .split("\n")
        .map((b) => b.trim())
        .filter(Boolean)
    : [];

  const sections = [
    {
      heading: bodyHeading,
      body: bodyText,
      ...(bullets.length ? { bullets } : {}),
    },
  ];

  const updatePayload = {
    title,
    excerpt,
    category,
    read_time: readTime,
    related_product_slug: relatedProductSlug || null,
    related_product_label: relatedProductLabel,
    sections,
    is_published: isPublished,
  };
  if (coverImage) {
    updatePayload.cover_image = coverImage;
  }

  const { data, error } = await supabase
    .from("blog_posts")
    .update(updatePayload)
    .eq("id", id)
    .select("slug")
    .single();

  if (error) return actionError(error.message);
  revalidateBlogRoutes(data?.slug);
  return actionSuccess("Blog post updated.", { slug: data?.slug });
}

export async function toggleBlogPostPublishAction(id, isPublished) {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { data, error } = await supabase
    .from("blog_posts")
    .update({ is_published: isPublished })
    .eq("id", id)
    .select("slug")
    .single();

  if (error) return actionError(error.message);
  revalidateBlogRoutes(data?.slug);
  return actionSuccess(isPublished ? "Post published." : "Post moved to draft.");
}

export async function deleteBlogPostAction(id) {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) return actionError(error.message);

  revalidateBlogRoutes();
  return actionSuccess("Blog post deleted.");
}

export async function seedDefaultBlogPostsAction() {
  await requireRole([USER_ROLES.ADMIN], "/admin-login");
  const supabase = await createClient();
  if (!supabase) return actionError("Supabase is not configured.");

  const rows = BLOG_POSTS.map((post) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    read_time: post.readTime,
    cover_image: post.coverImage,
    related_product_slug: post.relatedProductSlug,
    related_product_label: post.relatedProductLabel,
    sections: post.sections,
    is_published: true,
    published_at: post.publishedAt,
  }));

  const { error } = await supabase
    .from("blog_posts")
    .upsert(rows, { onConflict: "slug", ignoreDuplicates: true });

  if (error) return actionError(error.message);
  revalidateBlogRoutes();
  return actionSuccess("Imported 15 starter blog articles into Supabase.");
}
