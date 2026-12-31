"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export function ProductCard({ product }) {

  return (
    <Card className="group flex flex-col overflow-hidden rounded-3xl border-stone-200/80 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/products/${product.slug}`} className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-stone-400">
            No image
          </div>
        )}
      </Link>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            {product.category ? (
              <Badge tone="emerald">{product.category}</Badge>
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

        <div className="flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
          <Link
            href={`/products/${product.slug}`}
            className="text-xs font-semibold text-[#183F20] hover:underline"
          >
            View Details
          </Link>

          <Link
            href={`/wholesale?product=${encodeURIComponent(product.name)}#quote-form`}
          >
            <Button size="sm">
              Enquire Now
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
