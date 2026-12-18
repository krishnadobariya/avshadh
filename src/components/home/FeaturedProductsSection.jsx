import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getProducts } from "@/services/products.service";

async function FeaturedProductsList() {
  const { data, error, isConfigured } = await getProducts();
  return (
    <ProductGrid
      products={data.slice(0, 6)}
      error={error}
      isConfigured={isConfigured}
    />
  );
}

export function FeaturedProductsSection() {
  return (
    <section className="border-y border-stone-200 bg-[#F7F7EF]/60 py-16">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
              Live Catalog
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#183F20]">
              Featured Products
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245C28] hover:underline"
          >
            Open Retail Shop
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<LoadingState label="Loading featured products..." />}>
          <FeaturedProductsList />
        </Suspense>
      </Container>
    </section>
  );
}
