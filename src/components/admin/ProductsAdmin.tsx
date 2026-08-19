"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Edit3,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, cn } from "@/lib/utils";
import { removeStoredImage, isSupabaseStorageUrl } from "@/lib/storage";
import type { Product } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import RemoteImage from "@/components/admin/RemoteImage";

type ProductsAdminProps = {
  products: Product[];
};

export default function ProductsAdmin({ products }: ProductsAdminProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        (product.categories?.name ?? "").toLowerCase().includes(term)
    );
  }, [products, search]);

  async function toggleActive(product: Product, active: boolean) {
    setBusyId(product.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("products")
        .update({ active })
        .eq("id", product.id);
      if (error) throw error;
      toast(active ? `"${product.name}" is now visible on the website.` : `"${product.name}" is now hidden.`);
      router.refresh();
    } catch {
      toast("Could not update the product. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const supabase = createClient();

      const { data: images } = await supabase
        .from("product_images")
        .select("image_url")
        .eq("product_id", deleting.id);

      const urls = [
        deleting.main_image,
        ...(images ?? []).map((image) => image.image_url),
      ];

      const { error } = await supabase.from("products").delete().eq("id", deleting.id);
      if (error) throw error;

      for (const url of urls) {
        if (url && isSupabaseStorageUrl(url)) {
          try {
            await removeStoredImage(url);
          } catch {
            // Best effort cleanup; DB rows are already gone via cascade.
          }
        }
      }

      toast(`"${deleting.name}" was deleted.`);
      router.refresh();
    } catch {
      toast("Could not delete the product. Please try again.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products…"
            className="input !pl-9"
            aria-label="Search products"
          />
        </div>
        <Link href="/admin/products/new" className="btn btn-primary btn-md">
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      <p className="text-sm text-ink-soft">
        {filtered.length} of {products.length} products
      </p>

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-lg font-semibold text-ink">
              {products.length === 0 ? "No products yet" : "No matches"}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {products.length === 0
                ? "Add your first product to start showcasing your flowers."
                : "Try a different search term."}
            </p>
            {products.length === 0 && (
              <Link href="/admin/products/new" className="btn btn-primary btn-md mt-5">
                <Plus size={16} />
                Add Product
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-xs uppercase tracking-wider text-ink-soft">
                  <th className="px-5 py-3.5 font-semibold">Product</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Price</th>
                  <th className="px-5 py-3.5 font-semibold">Order</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-cream/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <RemoteImage
                          src={product.main_image}
                          alt={product.name}
                          className="h-12 w-12 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="block max-w-[220px] truncate font-semibold text-ink hover:text-primary"
                          >
                            {product.name}
                          </Link>
                          {product.featured && (
                            <span className="badge badge-featured mt-1">Featured</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">
                      {product.categories?.name ?? <span className="text-ink-soft/50">—</span>}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-ink">
                      {formatPrice(product.price) ?? (
                        <span className="text-ink-soft/60">On request</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">{product.sort_order}</td>
                    <td className="px-5 py-3.5">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={product.active}
                          onChange={(event) => toggleActive(product, event.target.checked)}
                          disabled={busyId === product.id}
                          aria-label={`Toggle ${product.name} visibility`}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span
                          className={cn(
                            "badge",
                            product.active ? "badge-success" : "badge-muted"
                          )}
                        >
                          {busyId === product.id ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : product.active ? (
                            "Active"
                          ) : (
                            "Inactive"
                          )}
                        </span>
                      </label>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="btn btn-sm btn-soft"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={14} />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleting(product)}
                          className="btn btn-sm btn-outline !border-danger/30 !text-danger hover:!bg-danger/5"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="flex items-center gap-2 text-xs text-ink-soft">
        <ArrowUpDown size={12} />
        Use the “Order” field to control the display order (lower numbers first).
        <Edit3 size={12} className="ml-2" />
        Edit a product to change it.
      </p>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete product?"
        message={`"${deleting?.name ?? ""}" and its images will be permanently deleted. This cannot be undone.`}
      />
    </div>
  );
}