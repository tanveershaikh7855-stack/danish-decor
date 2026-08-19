"use client";

import {
  buildGeneralEnquiryMessage,
  buildWhatsAppLink,
} from "@/lib/whatsapp";
import type { SiteSettings } from "@/lib/types";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";

export default function WhatsAppFloat({
  settings,
}: {
  settings: SiteSettings;
}) {
  const href = buildWhatsAppLink(
    settings.whatsapp,
    buildGeneralEnquiryMessage(settings.business_name)
  );

  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 animate-fade-in items-center justify-center rounded-full bg-[#25d366] text-white shadow-xl shadow-[#25d366]/40 transition-all duration-300 hover:scale-105 hover:bg-[#1fb857]"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}