import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";
import { ProductForm } from "@/components/admin/ProductForm";
import { getCategories, getProductByIdAdmin } from "@/services/products.service";

export const metadata = {
  title: "Edit Product",
};

async function EditProductContent({ paramsPromise }) {
  await connection();
  const { id } = await paramsPromise;
  const [productRes, categoriesRes] = await Promise.all([
    getProductByIdAdmin(id),
    getCategories({ includeInactive: true }),
  ]);

  if (!productRes.data) {
    return (
      <EmptyState
        title="Product not found"
        description="This product does not exist or may have been deleted."
      />
    );
  }

  return <ProductForm product={productRes.data} categories={categoriesRes.data} />;
}

export default function EditAdminProductPage({ params }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#183F20]">Edit Product</h1>
        <Link href="/admin/products" className="text-sm font-medium text-[#245C28] hover:underline">
          ← Back to Products
        </Link>
      </div>
      <Suspense fallback={<LoadingState label="Loading product..." />}>
        <EditProductContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
