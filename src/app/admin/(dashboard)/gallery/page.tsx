import { getAllGallery } from "@/lib/data";
import GalleryAdmin from "@/components/admin/GalleryAdmin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gallery",
};

export default async function AdminGalleryPage() {
  const items = await getAllGallery();

  return (
    <>
      <AdminPageHeader
        title="Gallery"
        description="Upload, caption, feature and reorder the photos on your public gallery."
      />
      <GalleryAdmin items={items} />
    </>
  );
}