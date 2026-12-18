import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#C6A64B]/30 bg-[#183F20] text-[#F7F7EF]">
      <Container className="grid gap-10 py-14 md:grid-cols-4">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src={siteConfig.logoPath}
              alt={`${siteConfig.name} Logo`}
              className="h-10 w-10 rounded-lg border border-[#C6A64B]/40 object-contain"
            />
            <div>
              <h3 className="text-lg font-bold tracking-wide text-white">
                {siteConfig.name}
              </h3>
              <p className="text-xs uppercase tracking-widest text-[#C6A64B]">
                India &amp; International Supply
              </p>
            </div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#F7F7EF]/80">
            {siteConfig.description}
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
            Quick Links
          </h4>
          <ul className="space-y-2 text-sm text-[#F7F7EF]/85">
            <li>
              <Link href="/products" className="hover:text-[#C6A64B]">
                Products
              </Link>
            </li>
            <li>
              <Link href="/wholesale" className="hover:text-[#C6A64B]">
                B2B Wholesale
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-[#C6A64B]">
                Shop Online (B2C)
              </Link>
            </li>
            <li>
              <Link href="/process" className="hover:text-[#C6A64B]">
                Our Process
              </Link>
            </li>
            <li>
              <Link href="/quality" className="hover:text-[#C6A64B]">
                Quality Assurance
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
            Trade &amp; Support
          </h4>
          <ul className="space-y-2 text-sm text-[#F7F7EF]/85">
            <li>Domestic: {siteConfig.contact.email}</li>
            <li>Exports: {siteConfig.contact.exportEmail}</li>
            <li>Origin: {siteConfig.contact.location}</li>
            <li>
              <Link href="/wholesale#quote-form" className="font-medium text-[#C6A64B] hover:underline">
                Request a Bulk Quote →
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10 py-4 text-center text-xs text-[#F7F7EF]/60">
        © 2026 {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
