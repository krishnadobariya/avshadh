import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { RegisterForms } from "@/components/auth/RegisterForms";

export const metadata = {
  title: "Wholesale Buyer Registration",
};

export default function WholesaleRegisterPage() {
  return (
    <div>
      <PageHeader
        badge="B2B Onboarding"
        title="Wholesale Buyer Registration"
        description="Create a B2B buyer account to access wholesale price slabs, submit bulk enquiries, and manage quotations."
      />
      <Container className="py-12">
        <RegisterForms />
      </Container>
    </div>
  );
}
