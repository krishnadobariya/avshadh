import { Suspense } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { requireRole, USER_ROLES } from "@/lib/auth";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";

export const metadata = {
  title: "Admin Portal",
};

async function AdminAuthGuard({ children }) {
  await requireRole([USER_ROLES.ADMIN], "/login");
  return children;
}

export default function AdminLayout({ children }) {
  return (
    <div className="bg-stone-50/70">
      <div className="border-b border-stone-200 bg-white">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-3">
          <span className="text-sm font-semibold text-[#183F20]">
            AVSHDH Admin Portal
          </span>
          <nav className="flex flex-wrap items-center gap-2">
            {siteConfig.adminLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-[#F7F7EF] hover:text-[#245C28]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </Container>
      </div>
      <Container className="py-8">
        <Suspense fallback={<LoadingState label="Verifying admin session..." />}>
          <AdminAuthGuard>{children}</AdminAuthGuard>
        </Suspense>
      </Container>
    </div>
  );
}
