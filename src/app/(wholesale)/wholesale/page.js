import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/StateFeedback";
import { WholesaleEnquiryForm } from "@/components/wholesale/WholesaleEnquiryForm";
import { getProducts } from "@/services/products.service";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "B2B Wholesale & International Export",
};

async function WholesaleContent({ searchParamsPromise }) {
  const params = await searchParamsPromise;
  const [{ data: products }, { profile }] = await Promise.all([
    getProducts({ channel: "wholesale" }),
    getCurrentUser(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#245C28]/15 bg-[#F7F7EF] p-5">
        <div>
          <h2 className="text-base font-semibold text-[#183F20]">
            Wholesale Buyer Portal
          </h2>
          <p className="text-sm text-stone-600">
            Register or sign in as a B2B buyer to view wholesale pricing slabs, track enquiries, and approve quotations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/wholesale/dashboard">
            <Button variant="outline">Wholesale Dashboard</Button>
          </Link>
          <Link href="/wholesale/register">
            <Button>Register as Wholesale Buyer</Button>
          </Link>
        </div>
      </div>

      <div id="quote-form">
        <WholesaleEnquiryForm
          products={products}
          initialProduct={params?.product || ""}
          defaultProfile={profile}
        />
      </div>
    </div>
  );
}

export default function WholesalePage({ searchParams }) {
  return (
    <div>
      <PageHeader
        badge="B2B & International Bulk"
        title="Wholesale & Export Enquiries"
        description="Direct bulk supply of DDGS, dehydrated onion, tomato, garlic, and ginger powders for Indian manufacturers and international importers."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading wholesale portal..." />}>
          <WholesaleContent searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
