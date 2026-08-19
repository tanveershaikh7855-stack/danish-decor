import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { getSettingsWithDefaults } from "@/lib/settings";
import { isValidColor } from "@/lib/utils";
import { siteUrl } from "@/lib/env";

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const display = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display-font",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: "Danish Flower — Premium Flowers & Arrangements",
    template: "%s | Danish Flower",
  },
  description:
    "Premium fresh flowers, bouquets and floral arrangements crafted with care for every special moment.",
  openGraph: {
    type: "website",
    siteName: "Danish Flower",
    title: "Danish Flower — Premium Flowers & Arrangements",
    description:
      "Premium fresh flowers, bouquets and floral arrangements crafted with care for every special moment.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Danish Flower — Premium Flowers & Arrangements",
    description:
      "Premium fresh flowers, bouquets and floral arrangements crafted with care for every special moment.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c2255c",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettingsWithDefaults();

  const primary =
    isValidColor(settings.primary_color) ? settings.primary_color : "#c2255c";
  const accent =
    isValidColor(settings.accent_color) ? settings.accent_color : "#f0a500";

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${body.variable} ${display.variable}`}>
        <style>{`:root{--brand-primary:${primary};--brand-accent:${accent}}`}</style>
        {children}
      </body>
    </html>
  );
}