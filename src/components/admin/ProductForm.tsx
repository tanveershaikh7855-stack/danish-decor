"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  Save,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugify, cn } from "@/lib/utils";
import { uploadImage, removeStoredImage, isSupabaseStorageUrl } from "@/lib/storage";
import type { Category, Product, ProductImage } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";
import ImageUpload from "@/components/admin/ImageUpload";
import Toggle from "@/components/admin/Toggle";
import RemoteImage from "@/components/admin/RemoteImage";

type ExtraImage = {
  id?: string;
  image_url: string;
};

export default function ProductForm({
  categories,
  product,
  existingImages,
}: {
  categories: Category[];
  product?: Product | null;
  existingImages?: ProductImage[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [price, setPrice] = useState(
    product?.price != null ? String(product.price) : ""
  );
  const [description, setDescription] = useState(product?.description ?? "");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [sortOrder, setSortOrder] = useState(String(product?.sort_order ?? 0));
  const [mainImage, setMainImage] = useState<string | null>(
    product?.main_image ?? null
  );
  const [extraImages, setExtraImages] = useState<ExtraImage[]>(
    (existingImages ?? []).map((image) => ({
      id: image.id,
      image_url: image.image_url,
    }))
  );
  const [pending, setPending] = useState(false);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extraFileInputId = "product-extra-images";

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function ensureUniqueSlug(): Promise<string> {
    const base = (slug.trim() || slugify(name)) || `product-${Date.now()}`;
    const supabase = createClient();
    for (let attempt = 0; attempt < 20; attempt++) {
      const suffix = attempt === 0 ? "" : `-${attempt + 1}`;
      const candidate = attempt === 0 ? base : `${base}${suffix}`;
      let query = supabase.from("products").select("id").eq("slug", candidate);
      if (isEdit && product) query = query.neq("id", product.id);
      const { data, error: queryError } = await query.maybeSingle();
      if (queryError) throw queryError;
      if (!data) return candidate;
    }
    return `${base}-${Date.now()}`;
  }

  async function handleUploadExtra(file: File | undefined) {
    if (!file) return;
    setUploadingExtra(true);
    try {
      const result = await uploadImage("products", file);
      if (!result.ok) {
        toast(result.error, "error");
        return;
      }
      setExtraImages((current) => [...current, { image_url: result.url }]);
    } finally {
      setUploadingExtra(false);
    }
  }

  async function handleRemoveExtra(index: number) {
    const image = extraImages[index];
    if (!image) return;
    if (image.id) {
      try {
        const supabase = createClient();
        await supabase.from("product_images").delete().eq("id", image.id);
        if (isSupabaseStorageUrl(image.image_url)) {
          await removeStoredImage(image.image_url);
        }
      } catch {
        toast("Could not remove the image. Please try again.", "error");
        return;
      }
    } else if (isSupabaseStorageUrl(image.image_url)) {
      try {
        await removeStoredImage(image.image_url);
      } catch {
        // Best effort.
      }
    }
    setExtraImages((current) => current.filter((_, i) => i !== index));
  }

  function moveExtra(index: number, direction: -1 | 1) {
    setExtraImages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      const finalSlug = await ensureUniqueSlug();

      const payload = {
        name: name.trim(),
        slug: finalSlug,
        description: description.trim() || null,
        category_id: categoryId || null,
        price: price.trim() === "" ? null : Number(price),
        main_image: mainImage,
        featured,
        active,
        sort_order: Number(sortOrder) || 0,
      };

      let productId = product?.id ?? null;

      if (isEdit && product) {
        const { error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", product.id);
        if (updateError) throw updateError;
        productId = product.id;
      } else {
        const { data, error: insertError } = await supabase
          .from("products")
          .insert(payload)
          .select("id")
          .single();
        if (insertError) throw insertError;
        productId = data.id;
      }

      if (productId) {
        const toInsert = extraImages
          .filter((image) => !image.id)
          .map((image, index) => ({
            product_id: productId,
            image_url: image.image_url,
            sort_order: index,
          }));
        if (toInsert.length > 0) {
          const { error } = await supabase.from("product_images").insert(toInsert);
          if (error) throw error;
        }

        const toRenumber = extraImages
          .filter((image) => image.id)
          .map((image, index) => ({ id: image.id, sort_order: index }));
        for (const item of toRenumber) {
          await supabase
            .from("product_images")
            .update({ sort_order: item.sort_order })
            .eq("id", item.id as string);
        }
      }

      toast(
        isEdit ? "Product updated successfully." : "Product added successfully."
      );
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error && err.message.includes("duplicate key")
          ? "Another product already uses this slug. Please change it."
          : "Could not save the product. Please check your details and try again.";
      setError(message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-8">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-primary"
      >
        <ArrowLeft size={15} />
        Back to Products
      </Link>

      <div className="card overflow-hidden">
        <div className="border-b border-line bg-cream/50 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Product details
          </h2>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="product-name" className="label">
              Product name <span className="text-danger">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              required
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="e.g. Rose Garden Bouquet"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="product-slug" className="label">
              Slug (URL)
            </label>
            <input
              id="product-slug"
              type="text"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(event.target.value);
              }}
              placeholder="auto-generated"
              className="input font-mono text-[13px]"
            />
            <p className="hint-text">Used in the page URL, e.g. /products/rose-garden-bouquet</p>
          </div>

          <div>
            <label htmlFor="product-category" className="label">
              Category
            </label>
            <select
              id="product-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="input"
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="product-price" className="label">
              Price (optional)
            </label>
            <input
              id="product-price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="e.g. 49.00"
              className="input"
            />
            <p className="hint-text">Leave empty to show “Price on request”.</p>
          </div>

          <div>
            <label htmlFor="product-order" className="label">
              Display order
            </label>
            <input
              id="product-order"
              type="number"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="input"
            />
            <p className="hint-text">Lower numbers appear first.</p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-description" className="label">
              Description (optional)
            </label>
            <textarea
              id="product-description"
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the product, materials, sizes or what makes it special…"
              className="input resize-y"
            />
          </div>

          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
            <Toggle
              checked={featured}
              onChange={setFeatured}
              label="Featured product"
              description="Show on the homepage featured section"
            />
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
            Main image
          </h2>
        </div>
        <div className="p-6">
          <ImageUpload
            bucket="products"
            value={mainImage}
            onChange={setMainImage}
            aspectClassName="aspect-[4/5] w-full sm:max-w-xs"
            hint="This image is shown on product cards and detail pages."
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-line bg-cream/50 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Additional images
          </h2>
        </div>
        <div className="p-6">
          {extraImages.length === 0 && (
            <p className="mb-4 text-sm text-ink-soft">
              No additional images yet. Add more photos of this product.
            </p>
          )}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {extraImages.map((image, index) => (
              <div
                key={image.id ?? image.image_url}
                className="group relative overflow-hidden rounded-2xl border border-line bg-cream"
              >
                <RemoteImage
                  src={image.image_url}
                  alt={`Additional image ${index + 1}`}
                  className="aspect-square w-full"
                />
                <div className="absolute right-2 top-2 flex gap-1.5 opacity-90 transition-opacity">
                  <button
                    type="button"
                    onClick={() => moveExtra(index, -1)}
                    disabled={index === 0}
                    aria-label="Move image up"
                    className="btn btn-sm !p-2 !rounded-lg bg-white/90 text-ink shadow-soft disabled:opacity-40"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveExtra(index, 1)}
                    disabled={index === extraImages.length - 1}
                    aria-label="Move image down"
                    className="btn btn-sm !p-2 !rounded-lg bg-white/90 text-ink shadow-soft disabled:opacity-40"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>
                <div className="absolute bottom-2 left-2 right-2 flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => setMainImage(image.image_url)}
                    className={cn(
                      "btn btn-sm flex-1 !text-[11px]",
                      mainImage === image.image_url
                        ? "btn-primary"
                        : "bg-white/90 text-ink shadow-soft"
                    )}
                  >
                    <Star size={12} />
                    {mainImage === image.image_url ? "Main" : "Set main"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveExtra(index)}
                    aria-label="Remove image"
                    className="btn btn-sm !p-2 !rounded-lg bg-danger text-white shadow-soft"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                {mainImage === image.image_url && (
                  <span className="badge badge-featured absolute left-2 top-2 !bg-white/90">
                    <Check size={11} />
                    Main
                  </span>
                )}
              </div>
            ))}
          </div>

          <label
            htmlFor={extraFileInputId}
            className={cn(
              "mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/20 px-4 py-5 text-sm font-medium text-ink-soft transition-colors hover:border-primary/40 hover:text-primary",
              uploadingExtra && "pointer-events-none opacity-60"
            )}
          >
            {uploadingExtra ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <UploadCloud size={16} />
                Add another image
              </>
            )}
          </label>
          <input
            id={extraFileInputId}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            className="hidden"
            onChange={(event) => {
              handleUploadExtra(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-danger/25 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/admin/products" className="btn btn-outline btn-md">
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
              {isEdit ? "Save Changes" : "Add Product"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}