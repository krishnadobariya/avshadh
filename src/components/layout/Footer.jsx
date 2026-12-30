"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Globe, Mail, PhoneCall, ShoppingBag } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="relative mt-auto overflow-hidden bg-[#0C1E10] text-white">
      {/* Atmospheric Aerial Forest Canopy Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src="/images/footer-forest-canopy.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E2513]/92 via-[#0E2513]/78 to-[#07140A]/96" />
      </div>

      <Container className="relative z-10 pt-10 sm:pt-12">
        {/* Top Architectural Brand + Quick CTA Strip */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Link
              href="/"
              aria-label={`${siteConfig.name} Home`}
              className="inline-flex h-12 w-40 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F7F7EF] px-3 shadow-md"
            >
              <img
                src={siteConfig.logoPath}
                alt={siteConfig.name}
                className="h-full w-full scale-[2.2] object-contain object-center"
              />
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-[#F7F7EF]/80 sm:text-sm">
              {siteConfig.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/wholesale#quote-form"
              className="inline-flex items-center gap-2 rounded-full bg-[#E2B448] px-5 py-2.5 text-xs font-bold text-[#183F20] shadow-sm transition-colors hover:bg-[#F7F7EF]"
            >
              Request Bulk Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/products#full-range"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-[#183F20]"
            >
              Shop Online
            </Link>
          </div>
        </div>

        {/* Clean 4-Column Editorial Grid */}
        <div className="grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h4 className="font-serif text-sm font-bold text-[#E2B448]">
              Supply &amp; Standards
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-[#F7F7EF]/80">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E2B448]" />
                India Domestic &amp; Global Export
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E2B448]" />
                Global Export (25–50 kg sacks)
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E2B448]" />
                B2C Resealable Retail Packs
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E2B448]" />
                80–100 Mesh Powders &amp; DDGS
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-sm font-bold text-[#E2B448]">
              Company
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-[#F7F7EF]/80">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/our-process"
                  className="transition-colors hover:text-white"
                >
                  Our Process
                </Link>
              </li>
              <li>
                <Link
                  href="/quality"
                  className="transition-colors hover:text-white"
                >
                  Quality Standards
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-sm font-bold text-[#E2B448]">
              Products
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-[#F7F7EF]/80">
              <li>
                <Link
                  href="/products"
                  className="transition-colors hover:text-white"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/vegetable-powder-supplier"
                  className="transition-colors hover:text-white"
                >
                  Dehydrated Powders
                </Link>
              </li>
              <li>
                <Link
                  href="/ddgs-supplier"
                  className="transition-colors hover:text-white"
                >
                  Corn &amp; Rice DDGS
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition-colors hover:text-white">
                  Shop Retail Packs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-sm font-bold text-[#E2B448]">
              Direct Desk
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-[#F7F7EF]/80">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="transition-colors hover:text-[#E2B448]"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.exportEmail}`}
                  className="transition-colors hover:text-[#E2B448]"
                >
                  {siteConfig.contact.exportEmail}
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-white"
                >
                  Contact Support
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-white"
                >
                  Account Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Subtle Architectural Brand Wordmark */}
        <div
          aria-hidden="true"
          className="select-none overflow-hidden pt-2 text-center font-serif text-[10vw] font-bold leading-none tracking-tight text-white/[0.05] lg:text-[7.5vw]"
        >
          AVSHDH ORGANICS
        </div>
      </Container>

      {/* Bottom Copyright Strip */}
      <div className="relative z-10 border-t border-white/10 bg-[#07140A]/85 backdrop-blur-xs">
        <Container className="flex flex-col items-center justify-between gap-3 py-3.5 text-xs text-[#F7F7EF]/75 sm:flex-row">
          <p>© 2026 {siteConfig.name}. All rights reserved.</p>

          <div className="flex items-center gap-2.5">
            <a
              href={`mailto:${siteConfig.contact.email}`}
              aria-label="Email AVSHDH ORGANICS"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-[#E2B448] hover:text-[#183F20]"
            >
              <Mail className="h-3.5 w-3.5" />
            </a>
            <Link
              href="/wholesale"
              aria-label="Global Export"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-[#E2B448] hover:text-[#183F20]"
            >
              <Globe className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/shop"
              aria-label="Retail Shop"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-[#E2B448] hover:text-[#183F20]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/contact"
              aria-label="Contact Support"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-[#E2B448] hover:text-[#183F20]"
            >
              <PhoneCall className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
