import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { RegisterForms } from "@/components/auth/RegisterForms";

export const metadata = {
  title: "Register",
};

export default function RegisterPage() {
  return (
    <div>
      <PageHeader
        badge="Create Account"
        title="Register with AVSHDH ORGANICS"
        description="Sign up as a Domestic Retail Customer or a B2B Wholesale Buyer."
      />
      <Container className="py-12">
        <RegisterForms />
      </Container>
    </div>
  );
}
