import { Suspense } from "react";
import Link from "next/link";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductForm } from "@/components/admin/ProductForm";
import { getCategories } from "@/services/products.service";

async function NewProductContent() {
  const { data: categories } = await getCategories({ includeInactive: true });
  return <ProductForm categories={categories} />;
}

export default function NewAdminProductPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#183F20]">New Product</h1>
        <Link href="/admin/products" className="text-sm font-medium text-[#245C28] hover:underline">
          ← Back to Products
        </Link>
      </div>
      <Suspense fallback={<LoadingState label="Loading form..." />}>
        <NewProductContent />
      </Suspense>
    </div>
  );
}
