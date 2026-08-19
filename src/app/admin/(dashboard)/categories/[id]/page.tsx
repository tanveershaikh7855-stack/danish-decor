import { notFound } from "next/navigation";
import { getAllCategories } from "@/lib/data";
import CategoryForm from "@/components/admin/CategoryForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Category",
};

export default async function EditCategoryPage({
  params,
}: PageProps<"/admin/categories/[id]">) {
  const { id } = await params;
  const categories = await getAllCategories();
  const category = categories.find((item) => item.id === id) ?? null;

  if (!category) {
    notFound();
  }

  return (
    <>
      <AdminPageHeader
        title={`Edit "${category.name}"`}
        description="Update the category details and image."
      />
      <CategoryForm category={category} />
    </>
  );
}