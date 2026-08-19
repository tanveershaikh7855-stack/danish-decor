import { notFound } from "next/navigation";
import { getAllCategories, getAllProductById, getProductImages } from "@/lib/data";
import ProductForm from "@/components/admin/ProductForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Product",
};

export default async function EditProductPage({
  params,
}: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [product, categories, images] = await Promise.all([
    getAllProductById(id),
    getAllCategories(),
    getProductImages(id),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <>
      <AdminPageHeader
        title={`Edit "${product.name}"`}
        description="Update the product details and photos."
      />
      <ProductForm
        categories={categories}
        product={product}
        existingImages={images}
      />
    </>
  );
}