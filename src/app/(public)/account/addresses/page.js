import { Suspense } from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { AddressBookClient } from "@/components/shop/AddressBookClient";

export const metadata = {
  title: "Shipping Addresses",
};

async function AddressesLoader() {
  const { user } = await requireAuth("/login");
  const supabase = await createClient();
  const { data } = await supabase
    .from("customer_addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false });

  return <AddressBookClient addresses={data || []} />;
}

export default function AccountAddressesPage() {
  return (
    <div>
      <PageHeader
        badge="Address Book"
        title="My Shipping Addresses"
        description="Manage saved delivery addresses for faster domestic checkout."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading addresses..." />}>
          <AddressesLoader />
        </Suspense>
      </Container>
    </div>
  );
}
