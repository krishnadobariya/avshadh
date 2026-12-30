import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AccountPageBanner } from "@/components/account/AccountPageBanner";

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
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-[#F7F7EF]/60 px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
          <Heart className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-[#183F20]">
          Your wishlist is empty
        </h2>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600 sm:text-sm">
          Save your favorite dehydrated powders and organic ingredients while browsing.
        </p>
        <Link
          href="/products#full-range"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#183F20] px-6 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28]"
        >
          <span>Browse Our Products</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#E2B448]" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((w) => (
        <div
          key={w.id}
          className="flex flex-col justify-between space-y-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-all hover:border-[#E2B448]"
        >
          <div>
            <Link
              href={`/products/${w.products.slug}`}
              className="font-serif text-base font-bold text-[#183F20] hover:underline"
            >
              {w.products.name}
            </Link>
            {w.products.short_description ? (
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                {w.products.short_description}
              </p>
            ) : null}
          </div>
          <Link
            href={`/products/${w.products.slug}`}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#183F20]/20 bg-[#F7F7EF] px-4 py-2 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
          >
            View Product
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ))}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <div className="bg-white py-10 sm:py-14">
      <Container className="space-y-8">
        <AccountPageBanner
          badge="Saved Items"
          title="My Wishlist"
          description="Products you have saved for later purchase."
          icon={Heart}
        />
        <Suspense fallback={<LoadingState label="Loading wishlist..." />}>
          <WishlistContent />
        </Suspense>
      </Container>
    </div>
  );
}
