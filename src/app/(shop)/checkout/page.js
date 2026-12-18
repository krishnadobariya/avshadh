import { Suspense } from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { CheckoutClient } from "@/components/shop/CheckoutClient";

export const metadata = {
  title: "Checkout",
};

async function CheckoutGate() {
  const { user } = await requireAuth("/login?next=/checkout");
  const supabase = await createClient();

  const { data: addresses } = await supabase
    .from("customer_addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false });

  return (
    <CheckoutClient
      savedAddresses={addresses || []}
      userEmail={user.email || ""}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div>
      <PageHeader
        badge="Secure Checkout"
        title="Complete Your Retail Order"
        description="Server-verified pricing, inventory check, and Razorpay payment."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Preparing secure checkout..." />}>
          <CheckoutGate />
        </Suspense>
      </Container>
    </div>
  );
}
