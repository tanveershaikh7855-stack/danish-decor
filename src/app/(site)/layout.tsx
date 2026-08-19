import type { Metadata } from "next";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import WhatsAppFloat from "@/components/site/WhatsAppFloat";
import RealtimeRefresh from "@/components/site/RealtimeRefresh";
import { getSettingsWithDefaults } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsWithDefaults();
  return {
    description: settings.hero_subtitle,
    openGraph: {
      title: `${settings.business_name} — Premium Flowers & Arrangements`,
      description: settings.hero_subtitle,
    },
    twitter: {
      title: `${settings.business_name} — Premium Flowers & Arrangements`,
      description: settings.hero_subtitle,
    },
  };
}

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettingsWithDefaults();

  return (
    <>
      <Header settings={settings} />
      <div className="flex min-h-[60vh] flex-col">
        <main className="flex-1">{children}</main>
      </div>
      <Footer settings={settings} />
      <WhatsAppFloat settings={settings} />
      <RealtimeRefresh />
    </>
  );
}