import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/Card";

export const metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        badge="About AVSHDH ORGANICS"
        title="Farm-to-Industry Agricultural & Food Ingredients"
        description="Serving domestic Indian manufacturers, retail households, and international bulk importers with consistent quality."
      />
      <Container className="grid gap-6 py-12 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-6">
            <h2 className="text-lg font-semibold text-stone-900">Our Product Focus</h2>
            <p className="text-sm leading-relaxed text-stone-600">
              We specialize in DDGS (Distillers Dried Grains with Solubles), dehydrated
              onion powder, tomato powder, garlic powder, ginger powder, and custom
              dehydrated agricultural ingredients.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-6">
            <h2 className="text-lg font-semibold text-stone-900">India &amp; Global Markets</h2>
            <p className="text-sm leading-relaxed text-stone-600">
              Whether you need retail consumer packs in India or container-load exports
              with full compliance documentation, our supply chain is structured for both
              B2C and B2B buyers.
            </p>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
