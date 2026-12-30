import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { LoadingState } from "@/components/ui/StateFeedback";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { AdminProductTable } from "@/components/admin/AdminProductTable";
import { getAllProductsAdmin, getCategories } from "@/services/products.service";

async function AdminProductsContent() {
  await connection();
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
    <div className="space-y-8">
      {/* Deep-Forest Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#183F20] p-7 text-white shadow-lg sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E2B448]/15 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B448]">
              <Package className="h-3 w-3" />
              Catalog &amp; Pricing
            </span>
            <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Product Management
            </h1>
            <p className="mt-1 text-xs text-[#F7F7EF]/80 sm:text-sm">
              Add, edit, publish, and manage categories, variants, specifications, and PDFs.
            </p>
          </div>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] shadow-xs transition-colors hover:bg-white sm:self-center"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      <Suspense fallback={<LoadingState label="Loading admin products..." />}>
        <AdminProductsContent />
      </Suspense>
    </div>
  );
}
