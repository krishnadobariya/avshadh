import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/StateFeedback";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { AdminProductTable } from "@/components/admin/AdminProductTable";
import { getAllProductsAdmin, getCategories } from "@/services/products.service";

async function AdminProductsContent() {
  const [productsRes, categoriesRes] = await Promise.all([
    getAllProductsAdmin(),
    getCategories({ includeInactive: true }),
  ]);

  return (
    <div className="space-y-6">
      <CategoryManager categories={categoriesRes.data} />
      <AdminProductTable products={productsRes.data} />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#183F20]">Product Management</h1>
          <p className="text-sm text-stone-600">
            Add, edit, publish, and manage categories, variants, specifications, and PDFs.
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      <Suspense fallback={<LoadingState label="Loading admin products..." />}>
        <AdminProductsContent />
      </Suspense>
    </div>
  );
}
