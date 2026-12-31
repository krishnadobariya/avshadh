"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search, Tag } from "lucide-react";
import { BLOG_CATEGORIES } from "@/config/blog-posts";

export function BlogCatalogClient({ posts = [] }) {
  const [selectedCategory, setSelectedCategory] = useState("All Articles");
  const [query, setQuery] = useState("");

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === "All Articles" || post.category === selectedCategory;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, selectedCategory, query]);

  const featured =
    selectedCategory === "All Articles" && !query.trim()
      ? filteredPosts[0]
      : null;
  const gridPosts = featured ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="space-y-10">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#183F20]/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {BLOG_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[#183F20] text-white shadow-sm"
                    : "bg-[#F7F7EF] text-[#183F20]/75 hover:bg-[#183F20]/10 hover:text-[#183F20]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#183F20]/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, powders, DDGS..."
            className="w-full rounded-full border border-[#183F20]/15 bg-[#F7F7EF]/60 py-2.5 pr-4 pl-10 text-sm text-[#183F20] placeholder:text-[#183F20]/45 focus:border-[#E2B448] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Featured Lead Article */}
      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="group grid overflow-hidden rounded-3xl border border-[#183F20]/12 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg lg:grid-cols-12"
        >
          <div className="relative h-64 overflow-hidden bg-[#183F20]/10 lg:col-span-6 lg:h-auto lg:min-h-[340px]">
            <img
              src={featured.coverImage}
              alt={featured.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute left-5 top-5 rounded-full bg-[#E2B448] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#183F20]">
              Featured Guide
            </span>
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#183F20]/65">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F7EF] px-3 py-1 text-[#183F20]">
                  <Tag className="h-3 w-3 text-[#E2B448]" />
                  {featured.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {featured.readTime}
                </span>
              </div>
              <h2 className="mt-4 font-sans text-2xl font-bold leading-snug tracking-tight text-[#183F20] sm:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#183F20]/75 sm:text-base">
                {featured.excerpt}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#183F20]/10 pt-5">
              <span className="text-xs font-medium text-stone-500">
                Published {featured.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183F20] transition-colors group-hover:text-[#245C28]">
                Read Article
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Article Grid */}
      {gridPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#183F20]/20 bg-white px-6 py-16 text-center">
          <BookOpen className="h-10 w-10 text-[#183F20]/35" />
          <p className="mt-3 text-base font-semibold text-[#183F20]">
            {posts.length === 0
              ? "No blog articles published yet"
              : "No matching articles found"}
          </p>
          <p className="mt-1 text-sm text-[#183F20]/65">
            {posts.length === 0
              ? "Articles published from the Admin Portal will appear here."
              : "Try clearing your search or switching to All Articles."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gridPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#183F20]/10 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#183F20]/25 hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden bg-[#F7F7EF]">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#183F20] shadow-sm backdrop-blur-sm">
                  {post.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <Clock className="h-3.5 w-3.5 text-[#183F20]/50" />
                    <span>{post.readTime}</span>
                    <span>•</span>
                    <span>{post.publishedAt}</span>
                  </div>
                  <h3 className="mt-2.5 line-clamp-2 font-sans text-lg font-bold leading-snug text-[#183F20] transition-colors group-hover:text-[#245C28]">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#183F20]/70">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#183F20]/10 pt-4 text-xs font-semibold text-[#183F20]">
                  <span className="truncate text-[#183F20]/65">
                    {post.relatedProductLabel}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[#183F20]">
                    Read
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
