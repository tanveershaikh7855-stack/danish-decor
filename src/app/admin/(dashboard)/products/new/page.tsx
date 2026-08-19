import { getAllCategories } from "@/lib/data";
import ProductForm from "@/components/admin/ProductForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Add Product",
};

export default async function NewProductPage() {
  const categories = await getAllCategories();

  return (
    <>
      <AdminPageHeader
        title="Add Product"
        description="Create a new product and upload its photos."
      />
      <ProductForm categories={categories} />
    </>
  );
}