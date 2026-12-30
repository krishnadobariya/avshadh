"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/utils/format";
import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";
import { Container } from "@/components/ui/Container";

const FALLBACK_IMAGES = new Map(
  AVSHDH_PRODUCT_RANGE.map((p) => [p.slug, p.image])
);

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, getSubtotal } = useCart();
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="bg-white py-10 sm:py-14">
      <Container className="space-y-8">
        {/* Deep-Forest Header Banner */}
        <div className="relative overflow-hidden rounded-[2rem] bg-[#183F20] p-7 text-white shadow-lg sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E2B448]/15 blur-3xl"
          />
          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B448]">
                <ShoppingBag className="h-3 w-3" />
                Shopping Cart · {totalCount} {totalCount === 1 ? "Item" : "Items"}
              </span>
              <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Your Retail Cart
              </h1>
              <p className="mt-1 text-xs text-[#F7F7EF]/80 sm:text-sm">
                Review your selected packs and quantities before checkout.
              </p>
            </div>

            <Link
              href="/products#full-range"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#183F20] sm:self-center"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Continue Shopping
            </Link>
          </div>
        </div>

        {!items.length ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-[#F7F7EF]/60 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
              Your cart is empty
            </h2>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600 sm:text-sm">
              Explore our dehydrated powders and organic ingredients to add packs to your cart.
            </p>
            <Link
              href="/products#full-range"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28]"
            >
              <span>Browse Our Products</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left 8 Cols: Cart Items with Product Images */}
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => {
                const imgSrc =
                  item.imageUrl ||
                  FALLBACK_IMAGES.get(item.slug) ||
                  "/images/hero-ingredients.jpg";
                const productHref = item.slug
                  ? `/products/${item.slug}`
                  : "/products#full-range";

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs transition-all hover:border-[#E2B448] sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex items-center gap-4">
                      <Link
                        href={productHref}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-stone-100 bg-[#F7F7EF] sm:h-24 sm:w-24"
                      >
                        <img
                          src={imgSrc}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </Link>

                      <div className="min-w-0 space-y-1">
                        <Link
                          href={productHref}
                          className="block font-serif text-base font-bold text-[#183F20] hover:underline sm:text-lg"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-stone-500 sm:text-sm">
                          {formatCurrency(item.price, item.currency)} / {item.unit}
                        </p>
                        <p className="text-xs font-semibold text-[#245C28]">
                          Line total:{" "}
                          {formatCurrency(item.price * item.quantity, item.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-stone-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center rounded-full border border-[#183F20]/15 bg-[#F7F7EF] p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#183F20] transition-colors hover:bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-xs font-bold text-[#183F20]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#183F20] transition-colors hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right 4 Cols: Warm Cream Order Summary */}
            <div className="rounded-3xl border border-[#C6A64B]/35 bg-[#F7F7EF] p-6 shadow-sm sm:p-7 lg:sticky lg:top-24 lg:col-span-4">
              <h2 className="font-serif text-xl font-bold text-[#183F20]">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3 border-t border-[#183F20]/10 pt-4 text-sm">
                <div className="flex justify-between text-xs text-stone-600 sm:text-sm">
                  <span>Items ({totalCount})</span>
                  <span className="font-semibold text-[#183F20]">
                    {formatCurrency(getSubtotal(), "INR")}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-stone-500">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="flex justify-between border-t border-[#183F20]/10 pt-3 text-base font-bold text-[#183F20]">
                  <span>Subtotal</span>
                  <span>{formatCurrency(getSubtotal(), "INR")}</span>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <Link
                  href="/checkout"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#183F20] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 text-[#E2B448]" />
                </Link>

                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full cursor-pointer rounded-full py-2.5 text-xs font-semibold text-stone-500 transition-colors hover:bg-white hover:text-red-600"
                >
                  Clear Cart
                </button>
              </div>

              <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-white p-3.5 text-xs text-[#183F20]/80">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#245C28]" />
                <span>Lab-tested pure ingredients · Freshly packed in India.</span>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
