"use client";

import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const rawNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "910000000000";
  const digits = rawNumber.replace(/\D/g, "");
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    "Hello AVSHDH ORGANICS, I would like to enquire about your products."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#245C28] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#183F20]"
    >
      <MessageCircle className="h-5 w-5 text-[#C6A64B]" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
