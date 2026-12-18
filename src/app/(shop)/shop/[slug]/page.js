import { Suspense } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateFeedback";
import { getProductBySlug } from "@/services/products.service";
import { formatCurrency } from "@/utils/format";

async function ProductDetailContent({ slugPromise }) {
  const { slug } = await slugPromise;
  const { data: product, error, isConfigured } = await getProductBySlug(slug);

  if (!isConfigured) {
    return (
      <EmptyState
        title="Supabase not configured"
        description="Connect Supabase in .env.local to view live product details."
        action={
          <Link href="/shop">
            <Button variant="outline">Back to Shop</Button>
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
        description="This product may be unavailable or removed."
        action={
          <Link href="/shop">
            <Button variant="outline">Back to Shop</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            No image available
          </div>
        )}
      </div>

      <div className="space-y-5">
        {product.category ? <Badge tone="emerald">{product.category}</Badge> : null}
        <h1 className="text-3xl font-bold text-stone-900">{product.name}</h1>
        <p className="text-2xl font-bold text-emerald-800">
          {formatCurrency(product.retail_price ?? product.price ?? 0, product.currency || "INR")}
          {product.unit ? (
            <span className="ml-2 text-sm font-normal text-stone-500">
              per {product.unit}
            </span>
          ) : null}
        </p>
        {product.description ? (
          <p className="text-sm leading-relaxed text-stone-600">{product.description}</p>
        ) : null}
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/wholesale">
            <Button variant="outline">Request Bulk / B2B Quote</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }) {
  return (
    <Container className="py-12">
      <Suspense fallback={<LoadingState label="Loading product details..." />}>
        <ProductDetailContent slugPromise={params} />
      </Suspense>
    </Container>
  );
}
