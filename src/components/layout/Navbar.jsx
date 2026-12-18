"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, ShoppingBag, User, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { Container } from "@/components/ui/Container";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useCart((state) => state.items);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur">
      {/* Top trade bar */}
      <div className="hidden border-b border-[#183F20]/10 bg-[#183F20] py-1.5 text-xs text-[#F7F7EF] sm:block">
        <Container className="flex items-center justify-between">
          <span>
            Domestic India &amp; International Bulk Supply · B2B Wholesale &amp; B2C Retail
          </span>
          <div className="flex items-center gap-4">
            <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-[#C6A64B]">
              {siteConfig.contact.email}
            </a>
            <span className="text-[#C6A64B]">|</span>
            <Link href="/admin" className="hover:text-[#C6A64B]">
              Admin Portal
            </Link>
          </div>
        </Container>
      </div>

      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <img
            src={siteConfig.logoPath}
            alt={`${siteConfig.name} Logo`}
            className="h-9 w-9 rounded-lg object-contain"
          />
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-wide text-[#183F20] sm:text-base">
              {siteConfig.name}
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-[#C6A64B] sm:block">
              Pure Agricultural Ingredients
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 xl:flex">
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-stone-700 transition-colors hover:text-[#245C28]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-sm font-medium text-stone-800 hover:bg-[#F7F7EF]"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-4 w-4 text-[#245C28]" />
            <span className="hidden sm:inline">Cart</span>
            {totalCount > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#245C28] px-1.5 text-xs font-semibold text-white">
                {totalCount}
              </span>
            ) : null}
          </Link>

          <Link
            href="/login"
            className="hidden items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-[#183F20] hover:bg-[#F7F7EF] md:inline-flex"
          >
            <User className="h-4 w-4 text-[#245C28]" />
            Login
          </Link>

          <Link
            href="/wholesale#quote-form"
            className="hidden rounded-lg bg-[#245C28] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183F20] sm:inline-flex whitespace-nowrap"
          >
            Request a Quote
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 xl:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {mobileOpen ? (
        <div className="border-t border-stone-200 bg-white px-4 py-4 xl:hidden">
          <nav className="grid gap-1 sm:grid-cols-2">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-[#F7F7EF] hover:text-[#245C28]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-[#F7F7EF]"
            >
              Login
            </Link>
            <Link
              href="/wholesale#quote-form"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#245C28] px-3 py-2 text-center text-sm font-semibold text-white hover:bg-[#183F20] sm:col-span-2"
            >
              Request a Quote
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
