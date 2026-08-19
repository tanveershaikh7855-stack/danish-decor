import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PUBLIC_NAV } from "@/lib/defaults";
import type { SiteSettings } from "@/lib/types";
import { buildPhoneLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";

export default function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const phoneLink = buildPhoneLink(settings.phone);

  return (
    <footer className="bg-ink text-white/80">
      <div className="container-site grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <p className="font-display text-2xl font-semibold text-white">
            {settings.business_name}
          </p>
          <p className="text-sm leading-relaxed text-white/60">
            {settings.footer_text}
          </p>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
            Explore
          </p>
          <ul className="space-y-2.5">
            {PUBLIC_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-white/70 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
            Contact
          </p>
          <ul className="space-y-3">
            {settings.phone && (
              <li>
                <a
                  href={phoneLink}
                  className="flex items-center gap-2.5 text-sm text-white/70 transition-colors hover:text-white"
                >
                  <Phone size={15} className="shrink-0" />
                  {settings.phone}
                </a>
              </li>
            )}
            {settings.whatsapp && (
              <li>
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm text-white/70 transition-colors hover:text-white"
                >
                  <WhatsAppIcon className="h-[15px] w-[15px] shrink-0" />
                  WhatsApp
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 text-sm text-white/70 transition-colors hover:text-white"
                >
                  <Mail size={15} className="shrink-0" />
                  {settings.email}
                </a>
              </li>
            )}
            {settings.instagram && (
              <li>
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm text-white/70 transition-colors hover:text-white"
                >
                  <span className="text-sm font-semibold">IG</span>
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
            Visit Us
          </p>
          <ul className="space-y-3">
            {settings.address && (
              <li className="flex items-start gap-2.5 text-sm text-white/70">
                <MapPin size={15} className="mt-0.5 shrink-0" />
                {settings.address}
              </li>
            )}
            {settings.business_hours && (
              <li className="flex items-start gap-2.5 text-sm text-white/70">
                <Clock size={15} className="mt-0.5 shrink-0" />
                {settings.business_hours}
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/50 sm:flex-row">
          <p>
            © {year} {settings.business_name}. All rights reserved.
          </p>
          <Link href="/admin" className="transition-colors hover:text-white/80">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}