import { RegisterForms } from "@/components/auth/RegisterForms";

export const metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return <RegisterForms defaultTab="retail" />;
}
