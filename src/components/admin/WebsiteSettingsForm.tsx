"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Layout, Loader2, Palette, Save, Type } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isValidColor } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";

export default function WebsiteSettingsForm({
  settings,
}: {
  settings: SiteSettings;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState({
    hero_title: settings.hero_title,
    hero_subtitle: settings.hero_subtitle,
    about_text: settings.about_text ?? "",
    cta_text: settings.cta_text,
    cta_link: settings.cta_link,
    featured_title: settings.featured_title,
    contact_title: settings.contact_title,
    services_title: settings.services_title,
    offers_title: settings.offers_title,
    footer_text: settings.footer_text,
    primary_color: isValidColor(settings.primary_color)
      ? settings.primary_color
      : "#c2255c",
    accent_color: isValidColor(settings.accent_color)
      ? settings.accent_color
      : "#f0a500",
  });

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!isValidColor(form.primary_color) || !isValidColor(form.accent_color)) {
      setError("Colors must be hex values like #c2255c.");
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("site_settings")
        .update({
          hero_title: form.hero_title.trim(),
          hero_subtitle: form.hero_subtitle.trim(),
          about_text: form.about_text.trim() || null,
          cta_text: form.cta_text.trim(),
          cta_link: form.cta_link.trim(),
          featured_title: form.featured_title.trim(),
          contact_title: form.contact_title.trim(),
          services_title: form.services_title.trim(),
          offers_title: form.offers_title.trim(),
          footer_text: form.footer_text.trim(),
          primary_color: form.primary_color,
          accent_color: form.accent_color,
        })
        .eq("id", 1);

      if (updateError) throw updateError;

      toast("Website settings saved. Changes are live.");
      router.refresh();
    } catch {
      setError("Could not save the settings. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-8">
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-cream/50 px-6 py-4">
          <Palette size={18} className="text-primary" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Brand colors
          </h2>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          <div>
            <label htmlFor="primary-color" className="label">
              Primary color
            </label>
            <div className="flex items-center gap-3">
              <input
                id="primary-color"
                type="color"
                value={form.primary_color}
                onChange={(event) =>
                  update("primary_color", event.target.value)
                }
                className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-white p-1"
              />
              <input
                type="text"
                value={form.primary_color}
                onChange={(event) =>
                  update("primary_color", event.target.value)
                }
                className="input font-mono text-[13px]"
                aria-label="Primary color hex"
              />
            </div>
          </div>
          <div>
            <label htmlFor="accent-color" className="label">
              Accent color
            </label>
            <div className="flex items-center gap-3">
              <input
                id="accent-color"
                type="color"
                value={form.accent_color}
                onChange={(event) =>
                  update("accent_color", event.target.value)
                }
                className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-white p-1"
              />
              <input
                type="text"
                value={form.accent_color}
                onChange={(event) =>
                  update("accent_color", event.target.value)
                }
                className="input font-mono text-[13px]"
                aria-label="Accent color hex"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-cream/50 px-6 py-4">
          <Type size={18} className="text-primary" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Hero &amp; primary CTA
          </h2>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="hero-title" className="label">
              Hero title
            </label>
            <input
              id="hero-title"
              type="text"
              value={form.hero_title}
              onChange={(event) => update("hero_title", event.target.value)}
              className="input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="hero-subtitle" className="label">
              Hero subtitle
            </label>
            <textarea
              id="hero-subtitle"
              rows={3}
              value={form.hero_subtitle}
              onChange={(event) => update("hero_subtitle", event.target.value)}
              className="input resize-y"
            />
          </div>
          <div>
            <label htmlFor="cta-text" className="label">
              Primary button text
            </label>
            <input
              id="cta-text"
              type="text"
              value={form.cta_text}
              onChange={(event) => update("cta_text", event.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="cta-link" className="label">
              Primary button link
            </label>
            <input
              id="cta-link"
              type="text"
              value={form.cta_link}
              onChange={(event) => update("cta_link", event.target.value)}
              placeholder="/products"
              className="input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="about-text" className="label">
              About text
            </label>
            <textarea
              id="about-text"
              rows={4}
              value={form.about_text}
              onChange={(event) => update("about_text", event.target.value)}
              placeholder="Tell visitors the story of your business…"
              className="input resize-y"
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-cream/50 px-6 py-4">
          <Layout size={18} className="text-primary" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Section titles &amp; footer
          </h2>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          <div>
            <label htmlFor="featured-title" className="label">
              Featured section title
            </label>
            <input
              id="featured-title"
              type="text"
              value={form.featured_title}
              onChange={(event) => update("featured_title", event.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="contact-title" className="label">
              Contact section title
            </label>
            <input
              id="contact-title"
              type="text"
              value={form.contact_title}
              onChange={(event) => update("contact_title", event.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="services-title" className="label">
              Services section title
            </label>
            <input
              id="services-title"
              type="text"
              value={form.services_title}
              onChange={(event) => update("services_title", event.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="offers-title" className="label">
              Offers section title
            </label>
            <input
              id="offers-title"
              type="text"
              value={form.offers_title}
              onChange={(event) => update("offers_title", event.target.value)}
              className="input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="footer-text" className="label">
              Footer text
            </label>
            <input
              id="footer-text"
              type="text"
              value={form.footer_text}
              onChange={(event) => update("footer_text", event.target.value)}
              className="input"
            />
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
              Save Settings
            </>
          )}
        </button>
      </div>
    </form>
  );
}
