import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getShippingConfig } from "@/services/shipping.service";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { CheckoutClient } from "@/components/shop/CheckoutClient";

export const metadata = {
  title: "Checkout",
};

async function CheckoutGate() {
  const [{ user, profile }, shippingConfig] = await Promise.all([
    getCurrentUser(),
    getShippingConfig(),
  ]);
  let addresses = [];

  if (user) {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase
        .from("customer_addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false });
      addresses = data || [];
    }
  }

  return (
    <CheckoutClient
      savedAddresses={addresses}
      userEmail={user?.email || profile?.email || ""}
      userProfile={profile || null}
      isAuthenticated={Boolean(user)}
      shippingConfig={shippingConfig}
    />
  );
}

export default function CheckoutPage() {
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
                <Lock className="h-3 w-3" />
                Secure Checkout
              </span>
              <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Complete Your Retail Order
              </h1>
              <p className="mt-1 text-xs text-[#F7F7EF]/80 sm:text-sm">
                Server-verified pricing, inventory check, and Razorpay payment.
              </p>
            </div>

            <Link
              href="/cart"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#183F20] sm:self-center"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Cart
            </Link>
          </div>
        </div>

        <Suspense fallback={<LoadingState label="Preparing secure checkout..." />}>
          <CheckoutGate />
        </Suspense>
      </Container>
    </div>
  );
}
