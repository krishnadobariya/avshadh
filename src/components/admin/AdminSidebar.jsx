"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Package,
  Receipt,
  Search,
  ShoppingCart,
  Truck,
  Users,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { LogoutButton } from "@/components/auth/LogoutButton";

const ICON_MAP = {
  "/admin": LayoutDashboard,
  "/admin/products": Package,
  "/admin/orders": ShoppingCart,
  "/admin/shipping": Truck,
  "/admin/support": LifeBuoy,
  "/admin/transactions": Receipt,
  "/admin/enquiries": Globe,
  "/admin/customers": Users,
  "/admin/blog": BookOpen,
  "/admin/seo": Search,
  "/admin/reports": BarChart3,
};

export function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        {/* Brand Logo Header */}
        <div className="border-b border-white/15 pb-5">
          <Link
            href="/admin"
            className="inline-flex h-12 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F7F7EF] px-4 shadow-sm"
          >
            <img
              src={siteConfig.logoPath}
              alt={siteConfig.name}
              className="h-full w-full scale-[2.1] object-contain object-center"
            />
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {siteConfig.adminLinks.map((link) => {
            const Icon = ICON_MAP[link.href] || LayoutDashboard;
            const isActive =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-[#E2B448] text-[#183F20] shadow-xs"
                    : "text-[#F7F7EF]/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-[#183F20]" : "text-[#E2B448]"
                  }`}
                />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Actions */}
      <div className="space-y-3 border-t border-white/15 pt-5">
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-[#F7F7EF] transition-colors hover:bg-white/15"
        >
          <span>View Storefront</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#E2B448]" />
        </Link>
        <div className="[&_button]:w-full [&_button]:justify-center [&_button]:rounded-xl [&_button]:border-white/20 [&_button]:bg-white/10 [&_button]:text-white [&_button]:hover:bg-white [&_button]:hover:text-[#183F20]">
          <LogoutButton />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-stone-200 bg-[#14331A] px-4 py-3 text-white lg:hidden">
        <Link
          href="/admin"
          className="inline-flex h-9 w-36 items-center justify-center overflow-hidden rounded-xl bg-[#F7F7EF] px-3 shadow-xs"
        >
          <img
            src={siteConfig.logoPath}
            alt={siteConfig.name}
            className="h-full w-full scale-[2.1] object-contain object-center"
          />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="bg-[#14331A] px-5 py-6 text-white lg:hidden">
          {navContent}
        </div>
      ) : null}

      {/* Desktop Fixed-Width Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-[#14331A] p-6 text-white lg:block">
        <div className="sticky top-6">{navContent}</div>
      </aside>
    </>
  );
}
