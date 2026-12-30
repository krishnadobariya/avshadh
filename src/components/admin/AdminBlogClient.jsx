"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createBlogPostAction,
  deleteBlogPostAction,
  seedDefaultBlogPostsAction,
  toggleBlogPostPublishAction,
  updateBlogPostAction,
} from "@/actions/blog.actions";
import { BLOG_CATEGORIES } from "@/config/blog-posts";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AdminBlogClient({
  posts = [],
  tableMissing = false,
  isConfigured = true,
  errorMessage = null,
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Articles");
  const [selectedProductSlug, setSelectedProductSlug] = useState(
    "dehydrated-white-onion-powder"
  );

  const categories = BLOG_CATEGORIES.filter((c) => c !== "All Articles");

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesCat =
        categoryFilter === "All Articles" || p.category === categoryFilter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, query, categoryFilter]);

  function openNewForm() {
    setEditingPost(null);
    setSelectedProductSlug("dehydrated-white-onion-powder");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startEdit(post) {
    setEditingPost(post);
    setSelectedProductSlug(
      post.relatedProductSlug || "dehydrated-white-onion-powder"
    );
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setEditingPost(null);
    setShowForm(false);
    setSelectedProductSlug("dehydrated-white-onion-powder");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSaving(true);
    const fd = new FormData(form);
    const productObj = AVSHDH_PRODUCT_RANGE.find(
      (p) => p.slug === selectedProductSlug
    );
    fd.set("relatedProductSlug", selectedProductSlug);
    fd.set(
      "relatedProductLabel",
      productObj?.name || "Explore Our Products"
    );
    fd.set("isPublished", form.isPublished.checked ? "true" : "false");

    let res;
    if (editingPost) {
      fd.set("id", editingPost.id);
      res = await updateBlogPostAction(fd);
    } else {
      res = await createBlogPostAction(fd);
    }

    setSaving(false);
    if (!res.ok) return toast.error(res.error || "Failed to save blog post.");
    toast.success(res.message);
    closeForm();
    form.reset();
    router.refresh();
  }

  async function handleSeed() {
    setSeeding(true);
    const res = await seedDefaultBlogPostsAction();
    setSeeding(false);
    if (!res.ok) return toast.error(res.error || "Failed to import articles.");
    toast.success(res.message);
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";

  if (!isConfigured) {
    return (
      <div className="rounded-3xl border border-dashed border-[#183F20]/20 bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#183F20]">
          Supabase is not configured.
        </p>
      </div>
    );
  }

  if (tableMissing) {
    return (
      <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        <p className="font-semibold">
          Database migration required: <code className="font-mono">public.blog_posts</code> table not found.
        </p>
        <p className="mt-1 text-xs text-amber-900">
          Run{" "}
          <code className="font-mono">
            supabase/migrations/20261230150000_blog_posts.sql
          </code>{" "}
          in your Supabase SQL Editor, then refresh this page to add and manage
          blog posts.
        </p>
      </div>
    );
  }

  const firstSection = editingPost?.sections?.[0] || {};
  const defaultBullets = Array.isArray(firstSection.bullets)
    ? firstSection.bullets.join("\n")
    : "";

  const publishedCount = posts.filter((p) => p.isPublished).length;
  const draftCount = posts.length - publishedCount;

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          <strong>Supabase error:</strong> {errorMessage}
        </div>
      )}

      {/* Top Action & Filter Bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#183F20]/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#183F20]/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blog posts..."
              className="w-full rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 py-2 pr-4 pl-10 text-sm text-[#183F20] placeholder:text-[#183F20]/45 focus:border-[#E2B448] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 px-4 py-2 text-xs font-semibold text-[#183F20] focus:border-[#E2B448] focus:outline-none"
          >
            {BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="hidden items-center gap-2 text-xs font-semibold sm:flex">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
              {publishedCount} Published
            </span>
            {draftCount > 0 && (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-stone-700">
                {draftCount} Draft
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Grid / List Toggle */}
          <div className="inline-flex rounded-full border border-[#183F20]/15 bg-[#F7F7EF] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid View"
              className={`rounded-full p-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-[#183F20] text-white"
                  : "text-[#183F20]/65 hover:text-[#183F20]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List View"
              className={`rounded-full p-1.5 transition-colors ${
                viewMode === "list"
                  ? "bg-[#183F20] text-white"
                  : "text-[#183F20]/65 hover:text-[#183F20]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {posts.length > 0 && (
            <Link
              href="/blog"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-4 py-2 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
            >
              View Live Blog
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}

          {posts.length === 0 && (
            <Button
              type="button"
              variant="secondary"
              onClick={handleSeed}
              disabled={seeding}
            >
              <Sparkles className="mr-1.5 h-4 w-4" />
              {seeding ? "Importing..." : "Import 15 Starter Articles"}
            </Button>
          )}

          {!showForm && (
            <Button type="button" onClick={openNewForm}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add New Blog Post
            </Button>
          )}
        </div>
      </div>

      {/* Collapsible Add / Edit Blog Post Form */}
      {showForm && (
        <Card className="rounded-3xl border-[#183F20]/15 shadow-md">
          <CardHeader className="border-b border-[#183F20]/10 bg-[#F7F7EF]/80 px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-[#183F20]">
                  {editingPost ? (
                    <>
                      <Pencil className="h-5 w-5 text-[#245C28]" />
                      Edit Blog Post
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5 text-[#245C28]" />
                      Add New Blog Post
                    </>
                  )}
                </h2>
                <p className="text-xs text-[#183F20]/65">
                  Upload a custom cover image and publish directly to{" "}
                  <span className="font-mono">/blog</span>.
                </p>
              </div>
              <Button type="button" variant="secondary" onClick={closeForm}>
                <X className="mr-1.5 h-4 w-4" />
                Close Form
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <form
              key={editingPost?.id || "new"}
              onSubmit={handleSubmit}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Article Title *
                </label>
                <input
                  name="title"
                  required
                  defaultValue={editingPost?.title || ""}
                  placeholder="e.g. Why Grade A+ Dehydrated Garlic Powder Elevates Seasoning Blends"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Category
                </label>
                <select
                  name="category"
                  defaultValue={editingPost?.category || categories[0]}
                  className={inputClass}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Read Time
                </label>
                <input
                  name="readTime"
                  defaultValue={editingPost?.readTime || "4 min read"}
                  placeholder="4 min read"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Upload Cover Image {editingPost ? "(Optional)" : "*"}
                </label>
                <input
                  type="file"
                  name="coverFile"
                  accept="image/*"
                  className="w-full rounded-xl border border-[#183F20]/15 bg-[#F7F7EF]/50 px-3 py-2 text-sm text-[#183F20] file:mr-3 file:rounded-full file:border-0 file:bg-[#183F20] file:px-3.5 file:py-1 file:text-xs file:font-semibold file:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Or Cover Image URL
                </label>
                <input
                  type="url"
                  name="coverImageUrl"
                  defaultValue={editingPost?.coverImage || ""}
                  placeholder="https://... (if not uploading a file)"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Linked Product
                </label>
                <select
                  value={selectedProductSlug}
                  onChange={(e) => setSelectedProductSlug(e.target.value)}
                  className={inputClass}
                >
                  {AVSHDH_PRODUCT_RANGE.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Custom URL Slug (Optional)
                </label>
                <input
                  name="slug"
                  disabled={Boolean(editingPost)}
                  defaultValue={editingPost?.slug || ""}
                  placeholder="auto-generated-from-title"
                  className={`${inputClass} disabled:bg-stone-100 disabled:text-stone-500`}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Short Excerpt *
                </label>
                <textarea
                  name="excerpt"
                  required
                  rows={2}
                  defaultValue={editingPost?.excerpt || ""}
                  placeholder="2-line summary shown on blog cards and Google search results..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Section Heading
                </label>
                <input
                  name="bodyHeading"
                  defaultValue={
                    firstSection.heading || "Key Insights & Practical Applications"
                  }
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Article Content *
                </label>
                <textarea
                  name="bodyText"
                  required
                  rows={5}
                  defaultValue={firstSection.body || ""}
                  placeholder="Write the full article details, benefits, specifications, or awareness information..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Key Takeaways / Bullet Points (Optional — one per line)
                </label>
                <textarea
                  name="bullets"
                  rows={3}
                  defaultValue={defaultBullets}
                  placeholder={"100% pure without fillers or preservatives\nMoisture controlled below 5% for 24-month shelf life"}
                  className={inputClass}
                />
              </div>

              <div className="flex items-center gap-2 pt-1 sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#183F20]">
                  <input
                    type="checkbox"
                    name="isPublished"
                    defaultChecked={editingPost ? editingPost.isPublished : true}
                    className="h-4 w-4 rounded border-[#183F20]/30 text-[#183F20] focus:ring-[#E2B448]"
                  />
                  Publish Immediately
                </label>
              </div>

              <div className="flex items-center gap-3 pt-2 sm:col-span-2">
                <Button type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingPost
                      ? "Save Changes"
                      : "Publish Blog Post"}
                </Button>
                <Button type="button" variant="secondary" onClick={closeForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Managed Blog Posts */}
      {filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#183F20]/20 bg-white px-6 py-16 text-center">
          <BookOpen className="h-10 w-10 text-[#183F20]/35" />
          <p className="mt-3 text-base font-semibold text-[#183F20]">
            {posts.length === 0
              ? "No blog posts published yet"
              : "No matching blog posts found"}
          </p>
          <p className="mt-1 max-w-md text-xs text-[#183F20]/65">
            {posts.length === 0
              ? "Click Add New Blog Post above to write your first article, or click Import 15 Starter Articles."
              : "Try clearing your search or category filter."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#183F20]/10 bg-white shadow-sm transition-all hover:border-[#183F20]/25 hover:shadow-md"
            >
              <div className="relative h-44 bg-[#F7F7EF]">
                {post.coverImage ? (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#183F20]/30">
                    <BookOpen className="h-8 w-8" />
                  </div>
                )}
                <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#183F20] shadow-sm">
                  {post.category}
                </span>
                <span
                  className={`absolute right-3.5 top-3.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${
                    post.isPublished
                      ? "bg-emerald-600 text-white"
                      : "bg-stone-700 text-white"
                  }`}
                >
                  {post.isPublished ? "Published" : "Draft"}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-[11px] font-medium text-stone-400">
                    {post.readTime} · {post.publishedAt}
                  </p>
                  <h3 className="mt-1.5 line-clamp-2 font-serif text-base font-bold text-[#183F20]">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-stone-600">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#183F20]/10 pt-3.5">
                  <button
                    type="button"
                    onClick={() => startEdit(post)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#183F20] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#123018]"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-3 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20]/10"
                  >
                    <ExternalLink className="h-3 w-3" />
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await toggleBlogPostPublishAction(
                        post.id,
                        !post.isPublished
                      );
                      if (!res.ok) return toast.error(res.error);
                      toast.success(res.message);
                      router.refresh();
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#183F20]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#F7F7EF]"
                    title={post.isPublished ? "Move to Draft" : "Publish"}
                  >
                    {post.isPublished ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await deleteBlogPostAction(post.id);
                      if (!res.ok) return toast.error(res.error);
                      toast.success(res.message);
                      router.refresh();
                    }}
                    className="ml-auto inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                    title="Delete Post"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card className="rounded-3xl border-[#183F20]/10 shadow-sm">
          <CardContent className="divide-y divide-[#183F20]/10 p-0">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-[#F7F7EF]/40 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-14 w-20 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F7F7EF] text-[#183F20]/40">
                      <BookOpen className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className="rounded-full bg-[#F7F7EF] px-2.5 py-0.5 text-[#183F20]">
                        {post.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 ${
                          post.isPublished
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {post.isPublished ? "Published" : "Draft"}
                      </span>
                      <span className="text-stone-400">{post.readTime}</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-[#183F20]">
                      {post.title}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      /blog/{post.slug}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(post)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#183F20] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#123018]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-full border border-[#183F20]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#F7F7EF]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await toggleBlogPostPublishAction(
                        post.id,
                        !post.isPublished
                      );
                      if (!res.ok) return toast.error(res.error);
                      toast.success(res.message);
                      router.refresh();
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#183F20]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#F7F7EF]"
                  >
                    {post.isPublished ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await deleteBlogPostAction(post.id);
                      if (!res.ok) return toast.error(res.error);
                      toast.success(res.message);
                      router.refresh();
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
