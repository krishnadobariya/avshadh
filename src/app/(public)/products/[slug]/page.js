import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateFeedback";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductCard } from "@/components/products/ProductCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { ProductSchema } from "@/components/seo/JsonLd";
import { buildPageMetadata, getPublicProductMetaBySlug } from "@/lib/seo";
import { getProductBySlug, getProducts } from "@/services/products.service";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getPublicProductMetaBySlug(slug);
  if (!product) {
    return buildPageMetadata({
      path: `/products/${slug}`,
      title: "Product",
      description: "AVSHDH ORGANICS agricultural and food ingredients.",
    });
  }

  const images = Array.isArray(product.product_images) ? product.product_images : [];
  const primaryImg = images.find((i) => i.is_primary)?.image_url || images[0]?.image_url;

  return buildPageMetadata({
    path: `/products/${slug}`,
    title: product.meta_title || product.name,
    description:
      product.meta_description ||
      product.short_description ||
      `${product.name} supplied by AVSHDH ORGANICS for B2B wholesale and B2C retail.`,
    image: primaryImg || "/images/hero-ingredients.jpg",
  });
}

async function ProductPageContent({ paramsPromise }) {
  await connection();
  const { slug } = await paramsPromise;
  const [{ data: product, error, isConfigured }, { data: allProducts }, { user }] =
    await Promise.all([getProductBySlug(slug), getProducts(), getCurrentUser()]);

  if (!isConfigured) {
    return (
      <EmptyState
        title="Supabase not configured"
        description="Connect Supabase in .env.local to view live product details."
        action={
          <Link href="/products">
            <Button variant="outline">Back to Products</Button>
          </Link>
        }
      />
    );
  }

  if (error) {
    return <ErrorState title="Error loading product" description={error.message} />;
  }

  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        description="This product may be unpublished or unavailable."
        action={
          <Link href="/products">
            <Button variant="outline">Back to Products</Button>
          </Link>
        }
      />
    );
  }

  const related = (allProducts || [])
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(product.category
      ? [
          {
            label: product.category,
            href: `/products?category=${product.category_slug || ""}`,
          },
        ]
      : []),
    { label: product.name, href: `/products/${product.slug}` },
  ];

  let isWishlisted = false;
  if (user && product?.id) {
    const supabase = await createClient();
    if (supabase) {
      const { data: wishRow } = await supabase
        .from("wishlists")
        .select("id")
        .eq("user_id", user.id)
        .eq("product_id", product.id)
        .maybeSingle();
      isWishlisted = Boolean(wishRow);
    }
  }

  return (
    <div className="space-y-14">
      <ProductSchema product={product} />
      <Breadcrumbs items={breadcrumbs} />
      <ProductDetailClient product={product} initialWishlisted={isWishlisted} />

      {related.length > 0 ? (
        <section className="border-t border-stone-200 pt-10">
          <h2 className="mb-6 text-2xl font-bold text-[#183F20]">
            Related Ingredients
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function ProductSlugPage({ params }) {
  return (
    <Container className="py-10">
      <Suspense fallback={<LoadingState label="Loading product..." />}>
        <ProductPageContent paramsPromise={params} />
      </Suspense>
    </Container>
  );
}
