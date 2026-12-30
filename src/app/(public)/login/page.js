import { Suspense } from "react";
import { LoadingState } from "@/components/ui/StateFeedback";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Log in",
};

async function LoginContent({ searchParamsPromise }) {
  const params = await searchParamsPromise;
  return <LoginForm nextPath={params?.next || "/account"} />;
}

export default function LoginPage({ searchParams }) {
  return (
    <Suspense fallback={<LoadingState label="Loading sign in form..." />}>
      <LoginContent searchParamsPromise={searchParams} />
    </Suspense>
  );
}
