import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { getCategories, getProducts } from "@/lib/data";
import { getSettingsWithDefaults } from "@/lib/settings";
import ProductCard from "@/components/site/ProductCard";
import EmptyState from "@/components/site/EmptyState";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsWithDefaults();
  return {
    title: "Products",
    description: `Browse our full range of flowers and arrangements at ${settings.business_name}.`,
  };
}

export default async function ProductsPage({
  searchParams,
}: PageProps<"/products">) {
  const params = await searchParams;
  const activeCategory = typeof params.category === "string" ? params.category : "";
  const search =
    typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";

  const [settings, categories, products] = await Promise.all([
    getSettingsWithDefaults(),
    getCategories(),
    getProducts({ category: activeCategory || undefined, q: search || undefined }),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-soft via-cream to-accent-soft">
        <div className="container-site py-14 text-center md:py-20">
          <p className="badge badge-featured mb-4 !px-4 !py-1.5 !text-xs !uppercase !tracking-[0.2em]">
            Our Collection
          </p>
          <h1 className="font-display text-4xl font-semibold text-ink md:text-5xl">
            Products
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-ink-soft">
            Explore our full range of fresh flowers and handcrafted arrangements.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <Filters
            categories={categories}
            activeCategory={activeCategory}
            search={search}
          />

          {products.length === 0 ? (
            <EmptyState
              title="No products found"
              message={
                search || activeCategory
                  ? "Try a different search term or category."
                  : "Products will appear here once the admin adds them."
              }
              action={{ label: "Clear filters", href: "/products" }}
            />
          ) : (
            <>
              <p className="mb-6 text-sm text-ink-soft">
                {products.length} {products.length === 1 ? "product" : "products"}
                {activeCategory && ` in ${categories.find((c) => c.slug === activeCategory)?.name ?? activeCategory}`}
              </p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    whatsappNumber={settings.whatsapp}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

function Filters({
  categories,
  activeCategory,
  search,
}: {
  categories: { slug: string; name: string }[];
  activeCategory: string;
  search: string;
}) {
  return (
    <div className="mb-10 space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <span className="chip">
            <SlidersHorizontal size={13} />
            Filter
          </span>
          <Link
            href="/products"
            className={`chip transition-colors hover:border-primary/40 ${
              !activeCategory ? "!border-primary !text-primary" : ""
            }`}
          >
            All
          </Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={
                activeCategory === category.slug
                  ? "/products"
                  : `/products?category=${category.slug}`
              }
              className={`chip transition-colors hover:border-primary/40 ${
                activeCategory === category.slug ? "!border-primary !text-primary" : ""
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>

        <form action="/products" method="get" className="w-full lg:max-w-xs">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60" />
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Search products…"
              className="input !pl-10"
              aria-label="Search products"
            />
            {search && (
              <Link
                href="/products"
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
              >
                <X size={16} />
              </Link>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}