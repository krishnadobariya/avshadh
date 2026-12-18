import { Suspense } from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState, LoadingState } from "@/components/ui/StateFeedback";

export const metadata = {
  title: "My Wishlist",
};

async function WishlistContent() {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();

  const { data } = await supabase
    .from("wishlists")
    .select(
      `
      id,
      products ( id, name, slug, short_description )
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const items = (data || []).filter((w) => w.products);

  if (!items.length) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        description="Save your favorite dehydrated powders and organic ingredients while browsing."
        action={
          <Link href="/shop">
            <Button>Browse Shop</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((w) => (
        <Card key={w.id}>
          <CardContent className="space-y-3 p-5">
            <Link
              href={`/products/${w.products.slug}`}
              className="text-base font-semibold text-[#183F20] hover:underline"
            >
              {w.products.name}
            </Link>
            {w.products.short_description ? (
              <p className="text-sm text-stone-600">{w.products.short_description}</p>
            ) : null}
            <Link href={`/products/${w.products.slug}`} className="inline-block">
              <Button size="sm" variant="outline">
                View Product
              </Button>
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <div>
      <PageHeader
        badge="Saved Items"
        title="My Wishlist"
        description="Products you have saved for later purchase."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading wishlist..." />}>
          <WishlistContent />
        </Suspense>
      </Container>
    </div>
  );
}
