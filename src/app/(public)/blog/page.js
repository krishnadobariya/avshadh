import { Suspense } from "react";
import { connection } from "next/server";
import { BookOpen } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { BlogCatalogClient } from "@/components/blog/BlogCatalogClient";
import { getPublishedBlogPosts } from "@/services/blog.service";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  "use cache";
  return buildPageMetadata({
    path: "/blog",
    title: "Knowledge & Product Awareness Blog",
    description:
      "Guides and awareness articles on dehydrated vegetable powders, spray-dried fruit powders, Corn & Rice DDGS animal nutrition, COA quality specs, and global export standards.",
    keywords: [
      "dehydrated vegetable powder blog",
      "corn ddgs cattle feed guide",
      "rice ddgs nutrition",
      "spray dried tomato powder",
      "onion powder export india",
    ],
  });
}

async function DynamicBlogCatalog() {
  await connection();
  const posts = await getPublishedBlogPosts();
  return <BlogCatalogClient posts={posts} />;
}

export default function BlogPage() {
  return (
    <div className="bg-[#F7F7EF] pb-20">
      {/* Botanical Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#183F20] via-[#1D4A27] to-[#275A30] pt-28 pb-16 text-white sm:pt-36 sm:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#E2B448]/10 blur-3xl"
        />
        <Container className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E2B448]/40 bg-[#E2B448]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#E2B448]">
            <BookOpen className="h-3.5 w-3.5" />
            Product &amp; Industry Awareness
          </span>
          <h1 className="mt-4 max-w-3xl font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Insights on Dehydrated Powders, DDGS Nutrition &amp; Clean-Label Exports
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            Practical guides for food manufacturers, spice blenders, dairy &amp;
            poultry feed formulators, and global importers sourcing directly from
            India.
          </p>
        </Container>
      </section>

      <Container className="relative z-20 -mt-6">
        <Suspense fallback={<LoadingState label="Loading articles..." />}>
          <DynamicBlogCatalog />
        </Suspense>
      </Container>
    </div>
  );
}
