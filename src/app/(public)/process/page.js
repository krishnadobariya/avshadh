import { PageHeader } from "@/components/layout/PageHeader";
import { ProcessAndQualitySection } from "@/components/home/ProcessAndQualitySection";

export const metadata = {
  title: "Our Process",
};

export default function ProcessPage() {
  return (
    <div>
      <PageHeader
        badge="Our Process"
        title="From Harvest to Fine Ingredient Powder"
        description="Controlled sorting, dehydration, precision milling, and moisture-sealed packaging."
      />
      <ProcessAndQualitySection />
    </div>
  );
}
