import { Suspense } from "react";
import Link from "next/link";
import { requireAuth, USER_ROLES } from "@/lib/auth";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/StateFeedback";
import { LogoutButton } from "@/components/auth/LogoutButton";

export const metadata = {
  title: "My Account",
};

const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: "Administrator",
  [USER_ROLES.B2B_BUYER]: "Wholesale Buyer",
  [USER_ROLES.CUSTOMER]: "Retail Customer",
};

async function AccountDetails() {
  const { user, profile } = await requireAuth("/login");
  const role = profile?.role || USER_ROLES.CUSTOMER;

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card className="md:col-span-2">
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#183F20]">
                {profile?.full_name || user.email}
              </h2>
              <p className="text-sm text-stone-600">{user.email}</p>
            </div>
            <Badge tone="emerald">{ROLE_LABELS[role] || "Retail Customer"}</Badge>
          </div>

          <div className="grid gap-3 border-t border-stone-100 pt-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-stone-500">Phone:</span>{" "}
              <span className="font-medium text-stone-900">
                {profile?.phone || "—"}
              </span>
            </div>
            <div>
              <span className="text-stone-500">Country:</span>{" "}
              <span className="font-medium text-stone-900">
                {profile?.country || "India"}
              </span>
            </div>
            {profile?.company_name ? (
              <div>
                <span className="text-stone-500">Company:</span>{" "}
                <span className="font-medium text-stone-900">
                  {profile.company_name}
                </span>
              </div>
            ) : null}
            {profile?.business_type ? (
              <div>
                <span className="text-stone-500">Business Type:</span>{" "}
                <span className="font-medium text-stone-900">
                  {profile.business_type}
                </span>
              </div>
            ) : null}
          </div>

          <div className="pt-2">
            <LogoutButton />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-6">
          <h3 className="font-semibold text-[#183F20]">Quick Actions</h3>
          <div className="flex flex-col gap-2">
            <Link href="/account/orders">
              <Button variant="outline" className="w-full">
                My Orders &amp; Tracking
              </Button>
            </Link>
            <Link href="/account/transactions">
              <Button variant="outline" className="w-full">
                Transaction History
              </Button>
            </Link>
            <Link href="/account/addresses">
              <Button variant="outline" className="w-full">
                Shipping Addresses
              </Button>
            </Link>
            <Link href="/account/wishlist">
              <Button variant="outline" className="w-full">
                My Wishlist
              </Button>
            </Link>
            <Link href="/shop">
              <Button variant="outline" className="w-full">
                Browse Retail Shop
              </Button>
            </Link>
            <Link href="/wholesale">
              <Button variant="outline" className="w-full">
                Submit Bulk Enquiry
              </Button>
            </Link>
            {role === USER_ROLES.ADMIN ? (
              <Link href="/admin">
                <Button className="w-full">Open Admin Portal</Button>
              </Link>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div>
      <PageHeader
        badge="My Account"
        title="Account Dashboard"
        description="Manage your AVSHDH ORGANICS profile and access your trade or retail channels."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading account..." />}>
          <AccountDetails />
        </Suspense>
      </Container>
    </div>
  );
}
