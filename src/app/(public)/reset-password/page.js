import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = {
  title: "Reset Password",
};

export default function ResetPasswordPage() {
  return (
    <div>
      <PageHeader
        badge="Account Security"
        title="Set a New Password"
        description="Choose a strong password for your AVSHDH ORGANICS account."
      />
      <Container className="py-12">
        <ResetPasswordForm />
      </Container>
    </div>
  );
}
