import { getSettingsWithDefaults } from "@/lib/settings";
import WebsiteSettingsForm from "@/components/admin/WebsiteSettingsForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Website Settings",
};

export default async function AdminSettingsPage() {
  const settings = await getSettingsWithDefaults();

  return (
    <>
      <AdminPageHeader
        title="Website Settings"
        description="Hero, colors, section titles and other display settings. Changes go live immediately."
      />
      <WebsiteSettingsForm settings={settings} />
    </>
  );
}
