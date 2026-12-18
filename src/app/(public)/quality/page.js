import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/Card";

export const metadata = {
  title: "Quality Assurance",
};

const STANDARDS = [
  {
    title: "Raw Material Screening",
    description: "Incoming produce and grain co-products are inspected for cleanliness and uniformity before processing.",
  },
  {
    title: "Moisture & Mesh Control",
    description: "Dehydration and milling parameters are monitored to maintain consistent particle size and shelf stability.",
  },
  {
    title: "Protective Packaging",
    description: "Food-grade inner liners and multi-wall bags protect ingredients from humidity during domestic and export transit.",
  },
];

export default function QualityPage() {
  return (
    <div>
      <PageHeader
        badge="Quality Assurance"
        title="Consistent Standards Across Every Batch"
        description="Structured quality checks for B2B wholesale, international bulk shipments, and domestic retail packs."
      />
      <Container className="grid gap-6 py-12 md:grid-cols-3">
        {STANDARDS.map((item) => (
          <Card key={item.title}>
            <CardContent className="space-y-3 p-6">
              <CheckCircle2 className="h-6 w-6 text-[#245C28]" />
              <h2 className="text-lg font-semibold text-[#183F20]">{item.title}</h2>
              <p className="text-sm leading-relaxed text-stone-600">
                {item.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </Container>
    </div>
  );
}
