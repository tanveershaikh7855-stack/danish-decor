"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  Clock,
  Link2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { SiteSettings } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";
import ImageUpload from "@/components/admin/ImageUpload";

export default function BusinessInfoForm({
  settings,
}: {
  settings: SiteSettings;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState({
    business_name: settings.business_name,
    logo_url: settings.logo_url,
    phone: settings.phone ?? "",
    whatsapp: settings.whatsapp ?? "",
    instagram: settings.instagram ?? "",
    google_maps: settings.google_maps ?? "",
    address: settings.address ?? "",
    email: settings.email ?? "",
    business_hours: settings.business_hours ?? "",
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!form.business_name.trim()) {
      setError("Business name is required.");
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("site_settings")
        .update({
          business_name: form.business_name.trim(),
          logo_url: form.logo_url,
          phone: form.phone.trim() || null,
          whatsapp: form.whatsapp.trim() || null,
          instagram: form.instagram.trim() || null,
          google_maps: form.google_maps.trim() || null,
          address: form.address.trim() || null,
          email: form.email.trim() || null,
          business_hours: form.business_hours.trim() || null,
        })
        .eq("id", 1);

      if (updateError) throw updateError;

      toast("Business info saved. The public website is now updated.");
      router.refresh();
    } catch {
      setError("Could not save the business info. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-8">
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-cream/50 px-6 py-4">
          <Building2 size={18} className="text-primary" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Business identity
          </h2>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="bi-name" className="label">
              Business name <span className="text-danger">*</span>
            </label>
            <input
              id="bi-name"
              type="text"
              required
              value={form.business_name}
              onChange={(event) => update("business_name", event.target.value)}
              className="input"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="label">Logo</label>
            <ImageUpload
              bucket="branding"
              value={form.logo_url}
              onChange={(url) => update("logo_url", url)}
              aspectClassName="h-32 w-32"
              hint="Shown in the header and footer of the public website."
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="bi-address" className="label">
              Address
            </label>
            <div className="relative">
              <MapPin
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
              />
              <input
                id="bi-address"
                type="text"
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                placeholder="Street, area, city"
                className="input !pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bi-hours" className="label">
              Business hours
            </label>
            <div className="relative">
              <Clock
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
              />
              <input
                id="bi-hours"
                type="text"
                value={form.business_hours}
                onChange={(event) =>
                  update("business_hours", event.target.value)
                }
                placeholder="Mon–Sat: 9am – 8pm"
                className="input !pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bi-maps" className="label">
              Google Maps link
            </label>
            <input
              id="bi-maps"
              type="url"
              value={form.google_maps}
              onChange={(event) => update("google_maps", event.target.value)}
              placeholder="https://maps.app.goo.gl/…"
              className="input"
            />
            <p className="hint-text">
              Share link from Google Maps; the site embeds it automatically.
            </p>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-cream/50 px-6 py-4">
          <Phone size={18} className="text-primary" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Contact channels
          </h2>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          <div>
            <label htmlFor="bi-phone" className="label">
              Phone number
            </label>
            <div className="relative">
              <Phone
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
              />
              <input
                id="bi-phone"
                type="tel"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                placeholder="+91 98765 43210"
                className="input !pl-9"
              />
            </div>
            <p className="hint-text">Used for the “Call us” buttons.</p>
          </div>

          <div>
            <label htmlFor="bi-whatsapp" className="label">
              WhatsApp number
            </label>
            <div className="relative">
              <MessageCircle
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
              />
              <input
                id="bi-whatsapp"
                type="tel"
                value={form.whatsapp}
                onChange={(event) => update("whatsapp", event.target.value)}
                placeholder="+91 98765 43210"
                className="input !pl-9"
              />
            </div>
            <p className="hint-text">Country code + number, e.g. +91…</p>
          </div>

          <div>
            <label htmlFor="bi-email" className="label">
              Email
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
              />
              <input
                id="bi-email"
                type="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="hello@example.com"
                className="input !pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bi-instagram" className="label">
              Instagram URL
            </label>
            <div className="relative">
              <Link2
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
              />
              <input
                id="bi-instagram"
                type="url"
                value={form.instagram}
                onChange={(event) => update("instagram", event.target.value)}
                placeholder="https://instagram.com/yourpage"
                className="input !pl-9"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-danger/25 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary btn-lg"
        >
          {pending ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save size={17} />
              Save Business Info
            </>
          )}
        </button>
      </div>
    </form>
  );
}
