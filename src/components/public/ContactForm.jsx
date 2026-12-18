"use client";

import { useState } from "react";
import { toast } from "sonner";
import { submitContactMessageAction } from "@/actions/contact.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function ContactForm() {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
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
    e.currentTarget.reset();
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-[#183F20]">Send Us a Message</h2>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <input name="name" required placeholder="Your Name" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
          <input name="email" type="email" required placeholder="Email Address" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
          <input name="phone" placeholder="Phone / WhatsApp (Optional)" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
          <input name="subject" placeholder="Subject" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
          <textarea name="message" required rows={4} placeholder="How can we help?" className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2" />
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Sending..." : "Send Message"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
