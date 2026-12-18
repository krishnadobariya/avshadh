"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/utils/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateFeedback";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, getSubtotal } = useCart();

  return (
    <div>
      <PageHeader
        badge="Shopping Cart"
        title="Your Retail Cart"
        description="Review your selected items before proceeding to checkout."
      />
      <Container className="py-12">
        {!items.length ? (
          <EmptyState
            title="Your cart is empty"
            description="Browse our retail catalog to add dehydrated powders and organic ingredients."
            action={
              <Link href="/shop">
                <Button>Browse Retail Shop</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <h3 className="font-semibold text-stone-900">{item.name}</h3>
                      <p className="text-sm text-stone-500">
                        {formatCurrency(item.price, item.currency)} / {item.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item.id, Number(e.target.value) || 1)
                        }
                        className="w-16 rounded-lg border border-stone-300 px-2 py-1 text-center text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="h-fit">
              <CardContent className="space-y-4 p-6">
                <h2 className="text-lg font-semibold text-stone-900">Order Summary</h2>
                <div className="flex justify-between border-t border-stone-100 pt-3 text-sm">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="font-bold text-stone-900">
                    {formatCurrency(getSubtotal(), "INR")}
                  </span>
                </div>
                <Link href="/checkout" className="block">
                  <Button className="w-full">Proceed to Checkout</Button>
                </Link>
                <Button variant="ghost" className="w-full" onClick={clearCart}>
                  Clear Cart
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </Container>
    </div>
  );
}
