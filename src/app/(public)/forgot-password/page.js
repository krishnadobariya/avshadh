import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return (
    <div>
      <PageHeader
        badge="Account Recovery"
        title="Forgot Your Password?"
        description="We will send a secure password reset link to your registered email."
      />
      <Container className="py-12">
        <ForgotPasswordForm />
      </Container>
    </div>
  );
}
