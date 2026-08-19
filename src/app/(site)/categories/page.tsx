import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/data";
import CategoryCard from "@/components/site/CategoryCard";
import EmptyState from "@/components/site/EmptyState";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Categories",
    description:
      "Browse flowers by category — bouquets, arrangements, seasonal specials and more.",
  };
}

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const countByCategory = new Map<string, number>();
  for (const product of products) {
    if (product.category_id) {
      countByCategory.set(
        product.category_id,
        (countByCategory.get(product.category_id) ?? 0) + 1
      );
    }
  }

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-soft via-cream to-accent-soft">
        <div className="container-site py-14 text-center md:py-20">
          <p className="badge badge-featured mb-4 !px-4 !py-1.5 !text-xs !uppercase !tracking-[0.2em]">
            Collections
          </p>
          <h1 className="font-display text-4xl font-semibold text-ink md:text-5xl">
            Categories
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-ink-soft">
            Find the perfect flowers for every occasion.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          {categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              message="Categories will appear here once the admin adds them."
              action={{ label: "Browse products", href: "/products" }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  productCount={countByCategory.get(category.id) ?? 0}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}