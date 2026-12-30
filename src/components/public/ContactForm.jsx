"use client";

import { useState } from "react";
import { toast } from "sonner";
import { submitContactMessageAction } from "@/actions/contact.actions";

export function ContactForm() {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSaving(true);
    const fd = new FormData(form);
    const res = await submitContactMessageAction({
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      subject: fd.get("subject"),
      message: fd.get("message"),
    });
    setSaving(false);

    if (!res.ok) return toast.error(res.error);
    toast.success(res.message);
    form.reset();
  }

  const inputClass =
    "w-full rounded-full border border-[#183F20]/20 bg-[#EDE7D6]/75 px-5 py-3 text-sm text-[#183F20] placeholder:text-[#183F20]/45 transition-colors focus:border-[#183F20] focus:bg-[#F7F7EF] focus:outline-none";

  return (
    <div className="rounded-3xl border border-stone-200/70 bg-white p-6 shadow-xl sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#183F20]">Name</label>
            <input
              name="name"
              required
              placeholder="Your Name"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#183F20]">Email</label>
            <input
              name="email"
              type="email"
              required
              placeholder="you@company.com"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#183F20]">
              Phone / WhatsApp (Optional)
            </label>
            <input
              name="phone"
              placeholder="+91 98765 43210"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#183F20]">Subject</label>
            <input
              name="subject"
              placeholder="Product enquiry or order help"
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#183F20]">Message</label>
          <textarea
            name="message"
            required
            rows={4}
            placeholder="Write your message here..."
            className="w-full rounded-2xl border border-[#183F20]/20 bg-[#EDE7D6]/75 px-5 py-3.5 text-sm text-[#183F20] placeholder:text-[#183F20]/45 transition-colors focus:border-[#183F20] focus:bg-[#F7F7EF] focus:outline-none"
          />
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center rounded-full bg-[#183F20] px-8 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Sending..." : "Send Message"}
          </button>
        </div>
      </form>
    </div>
  );
}
