import { RegisterForms } from "@/components/auth/RegisterForms";

export const metadata = {
  title: "B2B Buyer Registration",
};

export default function WholesaleRegisterPage() {
  return <RegisterForms defaultTab="wholesale" />;
}
