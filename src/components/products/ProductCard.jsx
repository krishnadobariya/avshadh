"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export function ProductCard({ product }) {
  const addItem = useCart((state) => state.addItem);

  function handleAddToCart() {
    addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="aspect-[4/3] w-full bg-stone-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-stone-400">
            No image
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            {product.category ? (
              <Badge tone="emerald">{product.category}</Badge>
            ) : null}
            {product.moq ? (
              <span className="text-xs text-stone-500">MOQ: {product.moq}</span>
            ) : null}
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="text-base font-semibold text-stone-900 hover:text-[#245C28]">
              {product.name}
            </h3>
          </Link>

          {product.short_description ? (
            <p className="line-clamp-2 text-sm text-stone-600">
              {product.short_description}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-stone-100 pt-3">
          <div>
            <p className="text-base font-bold text-stone-900">
              {formatCurrency(product.retail_price ?? product.price ?? 0, product.currency || "INR")}
            </p>
            {product.unit ? (
              <p className="text-xs text-stone-500">per {product.unit}</p>
            ) : null}
          </div>

          <Button size="sm" onClick={handleAddToCart}>
            <ShoppingCart className="h-4 w-4" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
