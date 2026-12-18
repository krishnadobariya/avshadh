import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export function SeoLandingPage({ page }) {
  return (
    <div>
      <PageHeader
        badge={page.badge}
        title={page.title}
        description={page.intro}
      />

      <Container className="space-y-10 py-12">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Products", href: "/products" },
            { label: page.title, href: page.path },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardContent className="space-y-5 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#183F20]">
                Supply Highlights
              </h2>
              <ul className="space-y-3">
                {page.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-stone-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-stone-100 pt-4">
                <h3 className="text-base font-semibold text-[#183F20]">
                  Key Applications
                </h3>
                <p className="mt-1 text-sm text-stone-600">{page.applications}</p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/wholesale#quote-form">
                  <Button>
                    Request Bulk Quote
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/products">
                  <Button variant="outline">Browse All Products</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="h-fit bg-[#F7F7EF]">
            <CardContent className="space-y-4 p-6">
              <h2 className="text-base font-semibold text-[#183F20]">
                Explore Related Pages
              </h2>
              <div className="flex flex-col gap-2">
                {page.relatedLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-[#183F20] hover:border-[#245C28]"
                  >
                    {link.label} →
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  );
}
