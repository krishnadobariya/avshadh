"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Mail, MapPin, Pencil, Phone, User, X } from "lucide-react";
import { toast } from "sonner";
import { updateProfileAction } from "@/actions/customer.actions";

export function ProfileDetailsCard({ email, profile }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [country, setCountry] = useState(profile?.country || "India");
  const [companyName, setCompanyName] = useState(profile?.company_name || "");

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfileAction({
      fullName,
      phone,
      country,
      companyName,
    });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Could not update profile.");
      return;
    }

    toast.success("Profile updated.");
    setEditing(false);
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-3.5 py-2 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";

  return (
    <div className="rounded-3xl border border-[#C6A64B]/30 bg-[#F7F7EF] p-6 shadow-sm lg:col-span-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-bold text-[#183F20]">
            Profile Details
          </h2>
          <p className="mt-1 text-xs text-stone-600">
            Your saved contact and account information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#183F20]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
        >
          {editing ? (
            <>
              <X className="h-3.5 w-3.5" />
              Cancel
            </>
          ) : (
            <>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </>
          )}
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="mt-5 space-y-3.5">
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#183F20]/80">
              Full Name
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#183F20]/80">
              Phone / WhatsApp
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#183F20]/80">
              Country
            </label>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="India"
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#183F20]/80">
              Company Name (Optional)
            </label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company or firm name"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 w-full rounded-full bg-[#183F20] py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      ) : (
        <div className="mt-5 space-y-3.5">
          {profile?.full_name ? (
            <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Full Name
                </p>
                <p className="truncate text-sm font-medium text-[#183F20]">
                  {profile.full_name}
                </p>
              </div>
            </div>
          ) : null}

          <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Email
              </p>
              <p className="truncate text-sm font-medium text-[#183F20]">
                {email}
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-2xl bg-white p-3.5">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Phone / WhatsApp
                </p>
                <p className="text-sm font-medium text-[#183F20]">
                  {profile?.phone || "Not added yet"}
                </p>
              </div>
            </div>
            {!profile?.phone ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="shrink-0 rounded-full bg-[#EEF2E6] px-2.5 py-1 text-[11px] font-bold text-[#183F20] hover:bg-[#E2B448]/30"
              >
                + Add
              </button>
            ) : null}
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Country
              </p>
              <p className="text-sm font-medium text-[#183F20]">
                {profile?.country || "India"}
              </p>
            </div>
          </div>

          {profile?.company_name ? (
            <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Company
                </p>
                <p className="text-sm font-medium text-[#183F20]">
                  {profile.company_name}
                </p>
                {profile?.business_type ? (
                  <p className="text-xs text-stone-500">{profile.business_type}</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
