"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/config/site";

export function AboutInquiryForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    setSubmitted(true);
    setName("");
    setContact("");
    setNotes("");
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#E2B448]/40 bg-white/10 p-6 text-[#F7F7EF] backdrop-blur-md">
        <div className="flex items-center gap-2 text-[#E2B448]">
          <CheckCircle2 className="h-5 w-5" />
          <p className="font-semibold">Inquiry Received</p>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#F7F7EF]/85 sm:text-sm">
          Thank you for contacting {siteConfig.name}. For urgent bulk or export
          quotations, write to{" "}
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="underline hover:text-[#E2B448]"
          >
            {siteConfig.contact.email}
          </a>{" "}
          or use our{" "}
          <Link href="/wholesale#quote-form" className="underline hover:text-[#E2B448]">
            Wholesale Quote Form
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 cursor-pointer text-xs font-semibold text-[#E2B448] hover:underline"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your Name"
        className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/55 backdrop-blur-md focus:border-[#E2B448] focus:outline-none"
      />
      <input
        type="text"
        required
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        placeholder="Email or Phone"
        className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/55 backdrop-blur-md focus:border-[#E2B448] focus:outline-none"
      />
      <textarea
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Products or quantity needed (e.g., Onion Powder, Corn DDGS)"
        className="w-full resize-none rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/55 backdrop-blur-md focus:border-[#E2B448] focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#183F20] shadow-md transition-colors hover:bg-[#E2B448]"
      >
        Send Inquiry
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </form>
  );
}
