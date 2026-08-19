import { Plus } from "lucide-react";
import Link from "next/link";
import { getAllCategories, getProducts } from "@/lib/data";
import CategoriesAdmin from "@/components/admin/CategoriesAdmin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Categories",
};

export default async function AdminCategoriesPage() {
  const [categories, products] = await Promise.all([
    getAllCategories(),
    getProducts(),
  ]);

  const productCounts: Record<string, number> = {};
  for (const product of products) {
    if (product.category_id) {
      productCounts[product.category_id] =
        (productCounts[product.category_id] ?? 0) + 1;
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Categories"
        description="Organise your products into browsable categories."
        action={
          <Link href="/admin/categories/new" className="btn btn-primary btn-md">
            <Plus size={16} />
            Add Category
          </Link>
        }
      />
      <CategoriesAdmin categories={categories} productCounts={productCounts} />
    </>
  );
}