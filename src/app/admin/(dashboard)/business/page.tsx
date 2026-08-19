import { getSettingsWithDefaults } from "@/lib/settings";
import BusinessInfoForm from "@/components/admin/BusinessInfoForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Business Info",
};

export default async function AdminBusinessInfoPage() {
  const settings = await getSettingsWithDefaults();

  return (
    <>
      <AdminPageHeader
        title="Business Info"
        description="Contact details, logo, address, business hours and social links. Changes go live immediately."
      />
      <BusinessInfoForm settings={settings} />
    </>
  );
}
