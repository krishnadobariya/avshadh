"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, ShoppingBag, User, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { createClient } from "@/lib/supabase/client";
import { Container } from "@/components/ui/Container";
import { CustomerNotifications } from "@/components/layout/CustomerNotifications";

export function Navbar() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");
  const isTransparentHero = pathname === "/about" || pathname === "/contact";
  const isProductsOverlay =
    pathname === "/products" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/wholesale/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";
  const isOverlay = isTransparentHero || isProductsOverlay;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userName, setUserName] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const items = useCart((state) => state.items);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    let subscription = null;

    async function loadUser() {
      try {
        const supabase = createClient();

        const resolveDisplayName = async (user) => {
          if (!user) {
            setUserName(null);
            setIsAdmin(false);
            return;
          }
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, role")
            .eq("id", user.id)
            .maybeSingle();

          setIsAdmin(profile?.role === "admin");

          const metaName =
            user.user_metadata?.full_name || user.user_metadata?.contact_name;
          setUserName(
            metaName ||
              profile?.full_name ||
              user.email?.split("@")[0] ||
              "Account"
          );
        };

        const {
          data: { user },
        } = await supabase.auth.getUser();
        await resolveDisplayName(user);

        const { data: listener } = supabase.auth.onAuthStateChange(
          (_event, session) => {
            resolveDisplayName(session?.user || null);
          }
        );
        subscription = listener?.subscription || null;
      } catch {
        setUserName(null);
      }
    }

    loadUser();
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  if (isAdminRoute) return null;

  return (
    <header
      className={
        isTransparentHero
          ? "fixed top-0 z-40 w-full bg-gradient-to-b from-[#0E2012]/80 via-[#0E2012]/45 to-transparent backdrop-blur-[2px]"
          : isProductsOverlay
            ? "fixed top-0 z-40 w-full bg-transparent backdrop-blur-[2px]"
            : "sticky top-0 z-40 w-full bg-[#F7F7EF]/95 backdrop-blur-md"
      }
    >
      {/* Top trade bar (hidden on hero-overlay pages) */}
      {!isOverlay && (
        <div className="hidden bg-[#112C16] py-1.5 text-xs text-[#F7F7EF] sm:block">
          <Container className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6A64B]" />
              Domestic India &amp; International Bulk Supply · Global Export &amp; B2C Retail
            </span>
            <div className="flex items-center gap-4">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="transition-colors hover:text-[#C6A64B]"
              >
                {siteConfig.contact.email}
              </a>
              {isAdmin && (
                <>
                  <span className="text-[#C6A64B]/60">|</span>
                  <Link
                    href="/admin"
                    className="transition-colors hover:text-[#C6A64B]"
                  >
                    Admin Portal
                  </Link>
                </>
              )}
            </div>
          </Container>
        </div>
      )}

      {/* Main Navbar */}
      <div className="mx-auto flex h-[74px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
        {/* Pure Brand Logo */}
        <Link
          href="/"
          className={`flex h-12 w-40 shrink-0 items-center justify-center overflow-hidden sm:h-14 sm:w-48 ${
            isTransparentHero ? "rounded-xl bg-white/90 px-2 shadow-sm" : ""
          }`}
        >
          <img
            src={siteConfig.logoPath}
            alt={`${siteConfig.name} Logo`}
            className="h-full w-full scale-[2.4] object-contain object-center"
          />
        </Link>

        {/* Center Navigation Bar */}
        <nav
          className={`hidden items-center gap-1 rounded-2xl border p-1 shadow-xs backdrop-blur-md xl:flex ${
            isTransparentHero
              ? "border-white/20 bg-white/10"
              : "border-[#183F20]/10 bg-white/80"
          }`}
        >
          {siteConfig.navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  isTransparentHero
                    ? isActive
                      ? "bg-[#E2B448] text-[#183F20] shadow-2xs"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                    : isActive
                      ? "border border-[#C6A64B]/45 bg-[#F7F7EF] text-[#183F20] shadow-2xs"
                      : "text-stone-600 hover:bg-[#F7F7EF]/70 hover:text-[#183F20]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {userName ? (
            <CustomerNotifications isTransparentHero={isTransparentHero} />
          ) : null}

          <Link
            href="/cart"
            className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isTransparentHero
                ? "text-white hover:bg-white/15"
                : "text-[#183F20] hover:bg-[#183F20]/10"
            }`}
            aria-label="Shopping cart"
          >
            <ShoppingBag
              className={`h-[18px] w-[18px] ${
                isTransparentHero ? "text-white" : "text-[#183F20]"
              }`}
            />
            {totalCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C6A64B] px-1 text-[10px] font-bold text-[#183F20]">
                {totalCount}
              </span>
            ) : null}
          </Link>

          <span
            className={`hidden h-4 w-px md:block ${
              isTransparentHero ? "bg-white/25" : "bg-[#183F20]/15"
            }`}
          />

          <Link
            href={userName ? "/account" : "/login"}
            className={`hidden items-center gap-1.5 text-xs font-semibold transition-colors md:inline-flex ${
              isTransparentHero
                ? "text-white hover:text-[#E2B448]"
                : "text-[#183F20] hover:text-[#245C28]"
            }`}
          >
            <User
              className={`h-4 w-4 shrink-0 ${
                isTransparentHero ? "text-[#E2B448]" : "text-[#245C28]"
              }`}
            />
            <span className="max-w-[140px] truncate">
              {userName || "Login"}
            </span>
          </Link>

          <Link
            href="/wholesale#quote-form"
            className={`hidden items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold tracking-wide shadow-xs transition-all sm:inline-flex ${
              isTransparentHero
                ? "rounded-full bg-[#E2B448] text-[#183F20] hover:bg-white"
                : "bg-[#183F20] text-[#F7F7EF] hover:bg-[#245C28]"
            }`}
          >
            Request a Quote
            <ArrowRight
              className={`h-3.5 w-3.5 ${
                isTransparentHero ? "text-[#183F20]" : "text-[#E2B448]"
              }`}
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border xl:hidden ${
              isTransparentHero
                ? "border-white/30 bg-white/10 text-white"
                : "border-stone-200 bg-white text-stone-700"
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-t border-stone-200 bg-white px-4 py-4 xl:hidden">
          <nav className="grid gap-1 sm:grid-cols-2">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-[#F7F7EF] hover:text-[#245C28]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={userName ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-[#F7F7EF]"
            >
              {userName || "Login"}
            </Link>
            <Link
              href="/wholesale#quote-form"
              onClick={() => setMobileOpen(false)}
              className="mt-1 rounded-full bg-[#183F20] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#245C28] sm:col-span-2"
            >
              Request a Quote
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
