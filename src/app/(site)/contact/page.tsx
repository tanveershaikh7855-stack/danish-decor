import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSettingsWithDefaults } from "@/lib/settings";
import {
  buildGeneralEnquiryMessage,
  buildPhoneLink,
  buildWhatsAppLink,
} from "@/lib/whatsapp";
import MapEmbed from "@/components/site/MapEmbed";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsWithDefaults();
  return {
    title: "Contact",
    description: `Get in touch with ${settings.business_name} — phone, WhatsApp, email or visit our studio.`,
  };
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

export default async function ContactPage() {
  const settings = await getSettingsWithDefaults();

  const waLink = buildWhatsAppLink(
    settings.whatsapp,
    buildGeneralEnquiryMessage(settings.business_name)
  );
  const phoneLink = buildPhoneLink(settings.phone);

  const channels: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string | null;
    href: string | null;
    external: boolean;
  }[] = [
    {
      icon: Phone,
      label: "Call us",
      value: settings.phone,
      href: phoneLink,
      external: false,
    },
    {
      icon: WhatsAppIcon,
      label: "WhatsApp",
      value: settings.whatsapp ? `Chat with us on ${settings.whatsapp}` : null,
      href: waLink,
      external: true,
    },
    {
      icon: InstagramGlyph,
      label: "Instagram",
      value: settings.instagram
        ? `Follow us — @${extractHandle(settings.instagram)}`
        : null,
      href: settings.instagram,
      external: true,
    },
    {
      icon: Mail,
      label: "Email",
      value: settings.email,
      href: settings.email ? `mailto:${settings.email}` : null,
      external: false,
    },
  ].filter((channel) => channel.value && channel.href);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-soft via-cream to-accent-soft">
        <div className="container-site py-14 text-center md:py-20">
          <p className="badge badge-featured mb-4 !px-4 !py-1.5 !text-xs !uppercase !tracking-[0.2em]">
            We&apos;d love to hear from you
          </p>
          <h1 className="font-display text-4xl font-semibold text-ink md:text-5xl">
            {settings.contact_title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-ink-soft">
            Questions, custom orders or special occasions — reach out any way
            you like.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href ?? undefined}
                {...(channel.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="card card-hover group flex flex-col items-start gap-3 p-6"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <channel.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold text-ink">
                    {channel.label}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft break-all">
                    {channel.value}
                  </p>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-2 lg:items-start">
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-ink md:text-3xl">
                Visit the Studio
              </h2>
              {settings.address && (
                <div className="card flex items-start gap-4 p-6">
                  <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <MapPin size={20} />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">Address</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                      {settings.address}
                    </p>
                  </div>
                </div>
              )}
              {settings.business_hours && (
                <div className="card flex items-start gap-4 p-6">
                  <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Clock size={20} />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">Business hours</p>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-ink-soft">
                      {settings.business_hours}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                {settings.google_maps && (
                  <a
                    href={settings.google_maps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-md"
                  >
                    <MapPin size={16} />
                    Get Directions
                  </a>
                )}
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-md"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </div>

            <MapEmbed mapsUrl={settings.google_maps} address={settings.address} className="h-full" />
          </div>

          {!settings.phone && !settings.whatsapp && !settings.address && (
            <div className="card mt-8 p-8 text-center text-sm text-ink-soft">
              Contact details will appear here once the admin adds them in{" "}
              <Link href="/admin" className="font-semibold text-primary hover:underline">
                Website Settings
              </Link>
              .
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function extractHandle(url: string): string {
  try {
    const path = new URL(url).pathname.replace(/^\/+|\/+$/g, "");
    return path || "us";
  } catch {
    return "us";
  }
}