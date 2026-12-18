import Link from "next/link";
import { ProductCard } from "@/components/products/ProductCard";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { Button } from "@/components/ui/Button";

export function ProductGrid({ products = [], error = null, isConfigured = true }) {
  if (!isConfigured) {
    return (
      <EmptyState
        title="Connect Supabase to load products"
        description="Products are fetched dynamically from your Supabase database. Add your Supabase keys in .env.local and run the initial schema migration to display your catalog."
        action={
          <Link href="/wholesale">
            <Button variant="outline">Submit a Bulk Enquiry</Button>
          </Link>
        }
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load products"
        description={error.message || "Database query failed."}
      />
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        title="No products available yet"
        description="Your product catalog is currently empty. Add products from the Admin portal or seed the products table in Supabase."
        action={
          <Link href="/admin/products">
            <Button variant="outline">Go to Admin Products</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
