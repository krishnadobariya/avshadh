import { Suspense } from "react";
import Link from "next/link";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { getBuyerEnquiries, getBuyerQuotations } from "@/services/enquiries.service";
import { getProducts } from "@/services/products.service";
import { formatCurrency } from "@/utils/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/StateFeedback";

export const metadata = {
  title: "Wholesale Dashboard",
};

async function WholesaleDashboardContent() {
  const { user, profile } = await requireRole(
    [USER_ROLES.B2B_BUYER, USER_ROLES.ADMIN],
    "/wholesale/register"
  );

  const [enquiriesRes, quotationsRes, productsRes] = await Promise.all([
    getBuyerEnquiries(user.id),
    getBuyerQuotations(user.id),
    getProducts({ channel: "wholesale" }),
  ]);

  const wholesaleProducts = (productsRes.data || []).filter(
    (p) => p.pricing_tiers?.length > 0
  );

  return (
    <div className="space-y-8">
      {/* Navigation & Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <Link href="/wholesale/dashboard">
            <Button size="sm">Dashboard</Button>
          </Link>
          <Link href="/wholesale/enquiries">
            <Button size="sm" variant="outline">
              Enquiries ({enquiriesRes.data.length})
            </Button>
          </Link>
          <Link href="/wholesale/quotations">
            <Button size="sm" variant="outline">
              Quotations ({quotationsRes.data.length})
            </Button>
          </Link>
          <Link href="/wholesale#quote-form">
            <Button size="sm" variant="secondary">
              New Bulk Enquiry
            </Button>
          </Link>
        </div>
      </div>

      {/* Company Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#183F20]">Company Profile</h2>
            <Badge tone="emerald">Authorized B2B Buyer</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <span className="text-stone-500">Company:</span>{" "}
            <strong className="text-stone-900">{profile?.company_name || "—"}</strong>
          </div>
          <div>
            <span className="text-stone-500">Contact:</span>{" "}
            <strong className="text-stone-900">{profile?.full_name || "—"}</strong>
          </div>
          <div>
            <span className="text-stone-500">Country:</span>{" "}
            <strong className="text-stone-900">{profile?.country || "India"}</strong>
          </div>
          <div>
            <span className="text-stone-500">Business Type:</span>{" "}
            <strong className="text-stone-900">{profile?.business_type || "—"}</strong>
          </div>
          <div>
            <span className="text-stone-500">Email:</span>{" "}
            <strong className="text-stone-900">{user.email}</strong>
          </div>
          <div>
            <span className="text-stone-500">Phone:</span>{" "}
            <strong className="text-stone-900">{profile?.phone || "—"}</strong>
          </div>
        </CardContent>
      </Card>

      {/* Wholesale-Only Pricing Slabs */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">
            Wholesale Price Slabs (Authorized B2B Only)
          </h2>
        </CardHeader>
        <CardContent>
          {wholesaleProducts.length === 0 ? (
            <p className="text-sm text-stone-500">
              No wholesale pricing slabs configured yet. Submit a bulk enquiry for custom pricing.
            </p>
          ) : (
            <div className="space-y-4">
              {wholesaleProducts.map((p) => (
                <div key={p.id} className="rounded-lg border border-stone-200 p-4">
                  <h3 className="font-semibold text-[#183F20]">{p.name}</h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {p.pricing_tiers.map((t) => (
                      <div key={t.id} className="rounded bg-[#F7F7EF] p-2.5 text-xs">
                        <span className="block font-medium text-stone-700">
                          {t.min_qty}
                          {t.max_qty ? `–${t.max_qty}` : "+"} {t.unit}
                        </span>
                        <span className="text-sm font-bold text-[#183F20]">
                          {formatCurrency(t.price_per_unit, t.currency)} / {t.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function WholesaleDashboardPage() {
  return (
    <div>
      <PageHeader
        badge="B2B Wholesale Portal"
        title="Wholesale Buyer Dashboard"
        description="Manage your company profile, view authorized B2B pricing slabs, and track enquiries & quotations."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading wholesale dashboard..." />}>
          <WholesaleDashboardContent />
        </Suspense>
      </Container>
    </div>
  );
}
