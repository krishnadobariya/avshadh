import { Suspense } from "react";
import { connection } from "next/server";
import { Edit } from "lucide-react";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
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
    <div className="space-y-8">
      <AdminPageHeader
        badge="Catalog"
        title="Edit Product"
        description="Update product details, pricing variants, images, and export specifications."
        icon={Edit}
        backHref="/admin/products"
        backLabel="Back to Products"
      />
      <Suspense fallback={<LoadingState label="Loading product..." />}>
        <EditProductContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
