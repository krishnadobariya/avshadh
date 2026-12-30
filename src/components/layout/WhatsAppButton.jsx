"use client";

import { usePathname } from "next/navigation";

export function WhatsAppButton() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const rawNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "910000000000";
  const digits = rawNumber.replace(/\D/g, "");
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    "Hello AVSHDH ORGANICS, I would like to enquire about your products."
  )}`;

  return (
    <div className="group fixed bottom-5 right-5 z-50 flex items-center gap-2.5">
      {/* Hover Slide-Out Label */}
      <span className="pointer-events-none hidden translate-x-2 rounded-full border border-[#183F20]/15 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#183F20] opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-block">
        Chat on WhatsApp
      </span>

      {/* Compact Circular Botanical WhatsApp Seal */}
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#E2B448]/70 bg-[#183F20] text-white shadow-xl transition-all duration-200 hover:scale-105 hover:border-[#E2B448] hover:bg-[#245C28]"
      >
        {/* Live Online Indicator Dot */}
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5"
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-75" />
          <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#25D366]" />
        </span>

        {/* Authentic WhatsApp Glyph */}
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-6 w-6 fill-current text-[#F7F7EF]"
        >
          <path d="M16.01 3.2C9.04 3.2 3.38 8.85 3.38 15.82c0 2.23.58 4.41 1.69 6.33L3.2 28.8l6.82-1.79a12.56 12.56 0 0 0 5.99 1.52h.01c6.96 0 12.62-5.66 12.62-12.63 0-3.37-1.31-6.54-3.7-8.93A12.54 12.54 0 0 0 16.01 3.2Zm7.34 17.95c-.31.87-1.8 1.67-2.49 1.77-.64.1-1.45.14-2.34-.15-.54-.17-1.23-.4-2.12-.79-3.73-1.61-6.17-5.37-6.36-5.62-.19-.25-1.52-2.02-1.52-3.86 0-1.84.96-2.74 1.3-3.11.34-.37.75-.46 1-.46.25 0 .5.01.72.01.23 0 .54-.09.84.64.31.75 1.05 2.57 1.14 2.75.09.19.15.41.03.66-.12.25-.19.4-.37.62-.19.22-.39.49-.56.66-.19.19-.38.39-.16.76.22.37.97 1.6 2.09 2.6 1.44 1.28 2.65 1.68 3.02 1.87.37.19.59.16.81-.09.22-.25.93-1.08 1.18-1.45.25-.37.5-.31.84-.19.34.12 2.18 1.03 2.55 1.22.37.19.62.28.71.44.09.16.09.9-.22 1.77Z" />
        </svg>
      </a>
    </div>
  );
}
