"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import type { Category } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";
import ImageUpload from "@/components/admin/ImageUpload";
import Toggle from "@/components/admin/Toggle";

export default function CategoryForm({
  category,
}: {
  category?: Category | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(category);

  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [description, setDescription] = useState(category?.description ?? "");
  const [imageUrl, setImageUrl] = useState<string | null>(category?.image_url ?? null);
  const [active, setActive] = useState(category?.active ?? true);
  const [sortOrder, setSortOrder] = useState(String(category?.sort_order ?? 0));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      let finalSlug = slug.trim() || slugify(name) || `category-${Date.now()}`;

      const existing = await supabase
        .from("categories")
        .select("id")
        .eq("slug", finalSlug)
        .maybeSingle();
      if (existing.data && existing.data.id !== category?.id) {
        finalSlug = `${finalSlug}-${Date.now() % 100000}`;
      }

      const payload = {
        name: name.trim(),
        slug: finalSlug,
        description: description.trim() || null,
        image_url: imageUrl,
        active,
        sort_order: Number(sortOrder) || 0,
      };

      if (isEdit && category) {
        const { error: updateError } = await supabase
          .from("categories")
          .update(payload)
          .eq("id", category.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("categories")
          .insert(payload);
        if (insertError) throw insertError;
      }

      toast(isEdit ? "Category updated successfully." : "Category added successfully.");
      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error && err.message.includes("duplicate key")
          ? "Another category already uses this slug. Please change it."
          : "Could not save the category. Please try again.";
      setError(message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-8">
      <Link
        href="/admin/categories"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-primary"
      >
        <ArrowLeft size={15} />
        Back to Categories
      </Link>

      <div className="card overflow-hidden">
        <div className="border-b border-line bg-cream/50 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Category details
          </h2>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="category-name" className="label">
              Category name <span className="text-danger">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              required
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="e.g. Wedding Flowers"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="category-slug" className="label">
              Slug (URL)
            </label>
            <input
              id="category-slug"
              type="text"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(event.target.value);
              }}
              placeholder="auto-generated"
              className="input font-mono text-[13px]"
            />
          </div>

          <div>
            <label htmlFor="category-order" className="label">
              Display order
            </label>
            <input
              id="category-order"
              type="number"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="input"
            />
            <p className="hint-text">Lower numbers appear first.</p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="category-description" className="label">
              Short description (optional)
            </label>
            <textarea
              id="category-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What kind of products are in this category?"
              className="input resize-y"
            />
          </div>

          <div className="sm:col-span-2">
            <Toggle
              checked={active}
              onChange={setActive}
              label="Active"
              description="Hidden from the public website when off"
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-line bg-cream/50 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Category image
          </h2>
        </div>
        <div className="p-6">
          <ImageUpload
            bucket="categories"
            value={imageUrl}
            onChange={setImageUrl}
            aspectClassName="aspect-[4/3] w-full sm:max-w-sm"
            hint="Shown on the category cards."
          />
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-danger/25 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/admin/categories" className="btn btn-outline btn-md">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary btn-md"
        >
          {pending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save size={16} />
              {isEdit ? "Save Changes" : "Add Category"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}