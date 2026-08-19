import CategoryForm from "@/components/admin/CategoryForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const metadata = {
  title: "Add Category",
};

export default function NewCategoryPage() {
  return (
    <>
      <AdminPageHeader
        title="Add Category"
        description="Create a new product category."
      />
      <CategoryForm />
    </>
  );
}