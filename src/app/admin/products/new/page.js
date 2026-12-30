import { Suspense } from "react";
import { connection } from "next/server";
import { PackagePlus } from "lucide-react";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getCategories } from "@/services/products.service";

async function NewProductContent() {
  await connection();
  const { data: categories } = await getCategories({ includeInactive: true });
  return <ProductForm categories={categories} />;
}

export default function NewAdminProductPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        badge="Catalog"
        title="Add New Product"
        description="Create a new retail or B2B export product with variants, images, and specifications."
        icon={PackagePlus}
        backHref="/admin/products"
        backLabel="Back to Products"
      />
      <Suspense fallback={<LoadingState label="Loading form..." />}>
        <NewProductContent />
      </Suspense>
    </div>
  );
}
