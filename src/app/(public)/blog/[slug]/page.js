import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  Tag,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import {
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/services/blog.service";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) {
    return buildPageMetadata({
      path: `/blog/${slug}`,
      title: "Article Not Found",
    });
  }

  return buildPageMetadata({
    path: `/blog/${post.slug}`,
    title: post.title,
    description: post.excerpt,
    image: post.coverImage,
    type: "article",
  });
}

async function BlogDetailContent({ paramsPromise }) {
  await connection();
  const { slug } = await paramsPromise;
  const [post, allPosts] = await Promise.all([
    getPublishedBlogPostBySlug(slug),
    getPublishedBlogPosts(),
  ]);
  if (!post) notFound();

  const relatedPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="bg-[#F7F7EF] pb-20">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#183F20] via-[#1D4A27] to-[#275A30] pt-28 pb-16 text-white sm:pt-36 sm:pb-20">
        <Container className="max-w-4xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Articles
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B448] px-3.5 py-1 text-[#183F20]">
              <Tag className="h-3 w-3" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-white/80">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
            <span className="text-white/60">•</span>
            <span className="text-white/80">Published {post.publishedAt}</span>
          </div>

          <h1 className="mt-4 font-sans text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/80">
            {post.excerpt}
          </p>
        </Container>
      </section>

      <Container className="relative z-10 -mt-8 max-w-4xl">
        {/* Cover Image */}
        <div className="overflow-hidden rounded-3xl border border-[#183F20]/10 bg-white shadow-lg">
          <img
            src={post.coverImage}
            alt={post.title}
            className="h-64 w-full object-cover sm:h-96"
          />
        </div>

        {/* Article Content */}
        <article className="mt-8 space-y-8 rounded-3xl border border-[#183F20]/10 bg-white p-6 shadow-sm sm:p-10">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-sans text-xl font-bold text-[#183F20] sm:text-2xl">
                {section.heading}
              </h2>
              <p className="text-sm leading-relaxed text-stone-700 sm:text-base">
                {section.body}
              </p>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 space-y-2 rounded-2xl bg-[#F7F7EF] p-5">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm font-medium text-[#183F20]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Related Product / Export CTA */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#183F20] p-6 text-white sm:flex-row sm:items-center">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E2B448]">
                <Package className="h-3.5 w-3.5" />
                Featured Product
              </span>
              <p className="font-sans text-lg font-bold">
                {post.relatedProductLabel}
              </p>
              <p className="text-xs text-white/75">
                Available for domestic retail packs and international bulk export
                containers.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {post.relatedProductSlug && (
                <Link
                  href={`/products/${post.relatedProductSlug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] transition-colors hover:bg-[#edd280]"
                >
                  View Product
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              <Link
                href="/wholesale"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                Request Bulk Quote
              </Link>
            </div>
          </div>
        </article>

        {/* More Articles */}
        <div className="mt-12 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-2xl font-bold text-[#183F20]">
              More Awareness &amp; Product Guides
            </h2>
            <Link
              href="/blog"
              className="text-xs font-semibold text-[#183F20] hover:underline"
            >
              View All ({allPosts.length})
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {relatedPosts.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#183F20]/10 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="text-[11px] font-semibold text-[#245C28]">
                  {item.category}
                </span>
                <h3 className="mt-1.5 line-clamp-2 font-sans text-base font-bold text-[#183F20] group-hover:text-[#245C28]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-stone-500">{item.readTime}</p>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}

export default function BlogDetailPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="bg-[#F7F7EF] py-32">
          <Container>
            <LoadingState label="Loading article..." />
          </Container>
        </div>
      }
    >
      <BlogDetailContent paramsPromise={params} />
    </Suspense>
  );
}
