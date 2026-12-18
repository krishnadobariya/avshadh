import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Login",
};

async function LoginContent({ searchParamsPromise }) {
  const params = await searchParamsPromise;
  return <LoginForm nextPath={params?.next || "/account"} />;
}

export default function LoginPage({ searchParams }) {
  return (
    <div>
      <PageHeader
        badge="Account Portal"
        title="Sign In to AVSHDH ORGANICS"
        description="Access your retail orders, B2B wholesale quotes, or admin dashboard."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading sign in form..." />}>
          <LoginContent searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
