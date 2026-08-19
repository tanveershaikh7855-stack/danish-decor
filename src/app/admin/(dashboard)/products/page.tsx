import { Plus } from "lucide-react";
import Link from "next/link";
import { getAllProducts } from "@/lib/data";
import ProductsAdmin from "@/components/admin/ProductsAdmin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Products",
};

export default async function AdminProductsPage() {
  const products = await getAllProducts();

  return (
    <>
      <AdminPageHeader
        title="Products"
        description="Add, edit and organise the products shown on your website."
        action={
          <Link href="/admin/products/new" className="btn btn-primary btn-md">
            <Plus size={16} />
            Add Product
          </Link>
        }
      />
      <ProductsAdmin products={products} />
    </>
  );
}