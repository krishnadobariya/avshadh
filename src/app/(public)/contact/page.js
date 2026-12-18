import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ContactForm } from "@/components/public/ContactForm";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: "Contact",
};

export default function ContactPage() {
  const waDigits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "910000000000").replace(/\D/g, "");

  return (
    <div>
      <PageHeader
        badge="Contact"
        title="Reach Our Domestic & Export Desks"
        description="Connect with AVSHDH ORGANICS for retail support, B2B wholesale pricing, or international export enquiries."
      />
      <Container className="grid gap-8 py-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardContent className="space-y-3 p-6">
              <h2 className="text-lg font-semibold text-[#183F20]">Direct Channels</h2>
              <p className="text-sm text-stone-600">
                Domestic Sales:{" "}
                <span className="font-medium text-stone-900">{siteConfig.contact.email}</span>
              </p>
              <p className="text-sm text-stone-600">
                International Exports:{" "}
                <span className="font-medium text-stone-900">{siteConfig.contact.exportEmail}</span>
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="secondary" size="sm">
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </Button>
                </a>
                <Link href="/wholesale#quote-form">
                  <Button variant="outline" size="sm">Bulk Quote Form</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </Container>
    </div>
  );
}
