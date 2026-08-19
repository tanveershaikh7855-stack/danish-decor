import Link from "next/link";
import {
  ArrowRight,
  Image as ImageIcon,
  Percent,
  ShoppingBag,
  Sparkles,
  Tags,
  Wrench,
} from "lucide-react";
import {
  getDashboardCounts,
  getRecentProducts,
} from "@/lib/data";
import { formatDateTime, truncate } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/env";
import RemoteImage from "@/components/admin/RemoteImage";

export default async function AdminDashboardPage() {
  const [counts, recent] = await Promise.all([
    getDashboardCounts(),
    getRecentProducts(5),
  ]);
  const configured = isSupabaseConfigured();

  const stats = [
    {
      label: "Products",
      value: counts.products,
      icon: ShoppingBag,
      href: "/admin/products",
      hint: "All products",
    },
    {
      label: "Categories",
      value: counts.categories,
      icon: Tags,
      href: "/admin/categories",
      hint: "All categories",
    },
    {
      label: "Gallery images",
      value: counts.gallery,
      icon: ImageIcon,
      href: "/admin/gallery",
      hint: "All images",
    },
    {
      label: "Featured products",
      value: counts.featured,
      icon: Sparkles,
      href: "/admin/products",
      hint: "Shown on homepage",
    },
    {
      label: "Services",
      value: counts.services,
      icon: Wrench,
      href: "/admin/services",
      hint: "All services",
    },
    {
      label: "Offers",
      value: counts.offers,
      icon: Percent,
      href: "/admin/offers",
      hint: `${counts.activeOffers} active`,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink md:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Overview of your website content.{" "}
          {counts.totalGallery > 0 && (
            <span className="font-medium text-ink">
              {counts.totalGallery} gallery image{counts.totalGallery === 1 ? "" : "s"}{" "}
              are live on the public website.
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="card card-hover p-6">
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <stat.icon size={20} />
              </span>
              <ArrowRight size={16} className="text-ink-soft/50" />
            </div>
            <p className="mt-5 font-display text-3xl font-bold text-ink">
              {stat.value}
            </p>
            <p className="mt-1 text-sm font-medium text-ink">{stat.label}</p>
            <p className="text-xs text-ink-soft">{stat.hint}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="font-display text-lg font-semibold text-ink">
              Recent Updates
            </h2>
            <Link
              href="/admin/products"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-soft">
              No products yet.{" "}
              <Link href="/admin/products/new" className="font-semibold text-primary hover:underline">
                Add your first product
              </Link>
              .
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-cream"
                  >
                    <RemoteImage
                      src={product.main_image}
                      alt={product.name}
                      className="h-12 w-12 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {product.name}
                      </p>
                      <p className="truncate text-xs text-ink-soft">
                        {product.categories?.name ?? "No category"} ·{" "}
                        {truncate(product.description ?? "No description", 60)}
                      </p>
                    </div>
                    <p className="shrink-0 text-xs text-ink-soft">
                      {formatDateTime(product.updated_at)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-ink">
            Website status
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
              <span className="text-ink-soft">Public website</span>
              <span className="badge badge-success">Live</span>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
              <span className="text-ink-soft">Supabase connection</span>
              {configured ? (
                <span className="badge badge-success">Configured</span>
              ) : (
                <span className="badge badge-warning">Not configured</span>
              )}
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
              <span className="text-ink-soft">Realtime updates</span>
              {configured ? (
                <span className="badge badge-success">Enabled</span>
              ) : (
                <span className="badge badge-muted">Awaiting setup</span>
              )}
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
              <span className="text-ink-soft">Images storage</span>
              {configured ? (
                <span className="badge badge-success">Ready</span>
              ) : (
                <span className="badge badge-muted">Awaiting setup</span>
              )}
            </li>
          </ul>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link href="/admin/products/new" className="btn btn-primary btn-md">
              Add Product
            </Link>
            <Link href="/admin/gallery" className="btn btn-outline btn-md">
              Manage Gallery
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}