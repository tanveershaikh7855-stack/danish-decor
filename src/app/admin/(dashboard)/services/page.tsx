import { getAllServices } from "@/lib/data";
import ServicesAdmin from "@/components/admin/ServicesAdmin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services",
};

export default async function AdminServicesPage() {
  const services = await getAllServices();

  return (
    <>
      <AdminPageHeader
        title="Services"
        description="Add, edit and organise the services you offer — visible on the public website."
      />
      <ServicesAdmin services={services} />
    </>
  );
}
