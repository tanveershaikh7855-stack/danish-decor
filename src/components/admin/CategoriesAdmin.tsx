"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { removeStoredImage, isSupabaseStorageUrl } from "@/lib/storage";
import type { Category } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import RemoteImage from "@/components/admin/RemoteImage";

export default function CategoriesAdmin({
  categories,
  productCounts,
}: {
  categories: Category[];
  productCounts: Record<string, number>;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter((category) =>
      category.name.toLowerCase().includes(term)
    );
  }, [categories, search]);

  async function toggleActive(category: Category, active: boolean) {
    setBusyId(category.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("categories")
        .update({ active })
        .eq("id", category.id);
      if (error) throw error;
      toast(
        active
          ? `"${category.name}" is now visible on the website.`
          : `"${category.name}" is now hidden.`
      );
      router.refresh();
    } catch {
      toast("Could not update the category. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", deleting.id);
      if (error) throw error;

      if (deleting.image_url && isSupabaseStorageUrl(deleting.image_url)) {
        try {
          await removeStoredImage(deleting.image_url);
        } catch {
          // Best effort cleanup.
        }
      }

      toast(`"${deleting.name}" was deleted.`);
      router.refresh();
    } catch {
      toast("Could not delete the category. Please try again.", "error");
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
            placeholder="Search categories…"
            className="input !pl-9"
            aria-label="Search categories"
          />
        </div>
        <Link href="/admin/categories/new" className="btn btn-primary btn-md">
          <Plus size={16} />
          Add Category
        </Link>
      </div>

      <p className="text-sm text-ink-soft">
        {filtered.length} of {categories.length} categories
      </p>

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-lg font-semibold text-ink">
              {categories.length === 0 ? "No categories yet" : "No matches"}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {categories.length === 0
                ? "Add your first category, then assign products to it."
                : "Try a different search term."}
            </p>
            {categories.length === 0 && (
              <Link href="/admin/categories/new" className="btn btn-primary btn-md mt-5">
                <Plus size={16} />
                Add Category
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-xs uppercase tracking-wider text-ink-soft">
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Products</th>
                  <th className="px-5 py-3.5 font-semibold">Order</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((category) => (
                  <tr key={category.id} className="transition-colors hover:bg-cream/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <RemoteImage
                          src={category.image_url}
                          alt={category.name}
                          className="h-12 w-12 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/categories/${category.id}`}
                            className="block max-w-[220px] truncate font-semibold text-ink hover:text-primary"
                          >
                            {category.name}
                          </Link>
                          {category.description && (
                            <p className="max-w-[260px] truncate text-xs text-ink-soft">
                              {category.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">
                      {productCounts[category.id] ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">{category.sort_order}</td>
                    <td className="px-5 py-3.5">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={category.active}
                          onChange={(event) => toggleActive(category, event.target.checked)}
                          disabled={busyId === category.id}
                          aria-label={`Toggle ${category.name} visibility`}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span
                          className={cn(
                            "badge",
                            category.active ? "badge-success" : "badge-muted"
                          )}
                        >
                          {busyId === category.id ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : category.active ? (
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
                          href={`/admin/categories/${category.id}`}
                          className="btn btn-sm btn-soft"
                        >
                          <Pencil size={14} />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleting(category)}
                          className="btn btn-sm btn-outline !border-danger/30 !text-danger hover:!bg-danger/5"
                          aria-label={`Delete ${category.name}`}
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

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete category?"
        message={`"${deleting?.name ?? ""}" will be deleted. Products in this category will keep existing but become uncategorised.`}
      />
    </div>
  );
}