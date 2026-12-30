import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Globe,
  Heart,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { requireAuth, USER_ROLES } from "@/lib/auth";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { ProfileDetailsCard } from "@/components/account/ProfileDetailsCard";

export const metadata = {
  title: "My Account",
};

const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: "Administrator",
  [USER_ROLES.B2B_BUYER]: "Wholesale Buyer",
  [USER_ROLES.CUSTOMER]: "Retail Customer",
};

const ACCOUNT_ACTIONS = [
  {
    href: "/account/orders",
    title: "My Orders & Tracking",
    description: "Check order status, shipping updates, and past purchases.",
    icon: Package,
  },
  {
    href: "/wholesale/quotations",
    title: "My Bulk Quotations",
    description: "View quotes sent by AVSHDH Organics, accept terms, or convert to orders.",
    icon: FileText,
  },
  {
    href: "/account/messages",
    title: "Messages & Chat History",
    description: "View all your order support and quotation chats in one timeline.",
    icon: MessageSquare,
  },
  {
    href: "/account/transactions",
    title: "Transaction History",
    description: "View your payment records and order receipts.",
    icon: Receipt,
  },
  {
    href: "/account/addresses",
    title: "Shipping Addresses",
    description: "Add or edit your saved home and business addresses.",
    icon: MapPin,
  },
  {
    href: "/account/wishlist",
    title: "My Wishlist",
    description: "Quickly access the products you saved for later.",
    icon: Heart,
  },
  {
    href: "/products#full-range",
    title: "Browse Our Products",
    description: "Explore 15+ dehydrated powders and cattle feed varieties.",
    icon: ShoppingBag,
  },
  {
    href: "/wholesale#quote-form",
    title: "Request Bulk Quote",
    description: "Get factory pricing for bulk Indian or export orders.",
    icon: Globe,
  },
];

async function AccountDetails() {
  const { user, profile } = await requireAuth("/login");
  const role = profile?.role || USER_ROLES.CUSTOMER;
  const displayName = profile?.full_name || user.email?.split("@")[0] || "Member";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="space-y-8">
      {/* Top Deep-Forest Welcome Banner */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#183F20] p-7 text-white shadow-lg sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E2B448]/15 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E2B448] font-serif text-2xl font-bold text-[#183F20] shadow-sm">
              {initial}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B448]">
                <ShieldCheck className="h-3 w-3" />
                {ROLE_LABELS[role] || "Retail Customer"}
              </span>
              <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {profile?.full_name || user.email}
              </h1>
              <p className="mt-0.5 text-xs text-[#F7F7EF]/80 sm:text-sm">
                {user.email}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <LogoutButton />
          </div>
        </div>
      </div>

      {/* Main Grid: Profile Info Left + Action Cards Right */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left 4 Cols: Editable Profile Summary Card */}
        <ProfileDetailsCard email={user.email} profile={profile} />

        {/* Right 8 Cols: Action Tiles */}
        <div className="space-y-4 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {role === USER_ROLES.ADMIN ? (
              <Link
                href="/admin"
                className="group flex items-start justify-between gap-4 rounded-2xl bg-[#183F20] p-5 text-white shadow-sm transition-all hover:bg-[#245C28] sm:col-span-2"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E2B448] text-[#183F20]">
                    <LayoutDashboard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-white">
                      Open Admin Portal
                    </h3>
                    <p className="mt-0.5 text-xs text-[#F7F7EF]/80">
                      Manage products, orders, inventory, and export enquiries.
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#E2B448] transition-transform group-hover:translate-x-1" />
              </Link>
            ) : null}

            {role === USER_ROLES.B2B_BUYER ? (
              <Link
                href="/wholesale/dashboard"
                className="group flex items-start justify-between gap-4 rounded-2xl bg-[#183F20] p-5 text-white shadow-sm transition-all hover:bg-[#245C28] sm:col-span-2"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E2B448] text-[#183F20]">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-white">
                      Open B2B &amp; Export Dashboard
                    </h3>
                    <p className="mt-0.5 text-xs text-[#F7F7EF]/80">
                      View bulk pricing slabs, track enquiries, and approve quotations.
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#E2B448] transition-transform group-hover:translate-x-1" />
              </Link>
            ) : null}

            {ACCOUNT_ACTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-start justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-all hover:border-[#E2B448] hover:shadow-md"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2E6] text-[#183F20] transition-colors group-hover:bg-[#183F20] group-hover:text-[#E2B448]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#183F20]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-stone-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-stone-300 transition-all group-hover:translate-x-1 group-hover:text-[#183F20]" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="bg-white py-10 sm:py-14">
      <Container>
        <Suspense fallback={<LoadingState label="Loading account..." />}>
          <AccountDetails />
        </Suspense>
      </Container>
    </div>
  );
}
