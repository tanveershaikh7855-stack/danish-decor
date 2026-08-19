"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { removeStoredImage, isSupabaseStorageUrl } from "@/lib/storage";
import type { GalleryItem } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Modal from "@/components/admin/Modal";
import ImageUpload from "@/components/admin/ImageUpload";
import Toggle from "@/components/admin/Toggle";
import RemoteImage from "@/components/admin/RemoteImage";

type Draft = {
  id?: string;
  image_url: string | null;
  title: string;
  caption: string;
  tag: string;
  featured: boolean;
  active: boolean;
};

const EMPTY_DRAFT: Draft = {
  image_url: null,
  title: "",
  caption: "",
  tag: "",
  featured: false,
  active: true,
};

export default function GalleryAdmin({
  items,
}: {
  items: GalleryItem[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<GalleryItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function openAdd() {
    setDraft(EMPTY_DRAFT);
    setModalOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setDraft({
      id: item.id,
      image_url: item.image_url,
      title: item.title ?? "",
      caption: item.caption ?? "",
      tag: item.tag ?? "",
      featured: item.featured,
      active: item.active,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!draft.image_url) {
      toast("Please upload an image first.", "error");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        image_url: draft.image_url,
        title: draft.title.trim() || null,
        caption: draft.caption.trim() || null,
        tag: draft.tag.trim() || null,
        featured: draft.featured,
        active: draft.active,
      };

      if (draft.id) {
        const { error } = await supabase
          .from("gallery")
          .update(payload)
          .eq("id", draft.id);
        if (error) throw error;
      } else {
        const maxOrder = items.reduce(
          (max, item) => Math.max(max, item.sort_order),
          -1
        );
        const { error } = await supabase
          .from("gallery")
          .insert({ ...payload, sort_order: maxOrder + 1 });
        if (error) throw error;
      }

      toast(draft.id ? "Gallery image updated." : "Gallery image added.");
      setModalOpen(false);
      router.refresh();
    } catch {
      toast("Could not save the gallery image. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const supabase = createClient();
      const { error } = await supabase.from("gallery").delete().eq("id", deleting.id);
      if (error) throw error;

      if (isSupabaseStorageUrl(deleting.image_url)) {
        try {
          await removeStoredImage(deleting.image_url);
        } catch {
          // Best effort cleanup.
        }
      }

      toast("Gallery image deleted.");
      router.refresh();
    } catch {
      toast("Could not delete the image. Please try again.", "error");
    }
  }

  async function toggleActive(item: GalleryItem, active: boolean) {
    setBusyId(item.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("gallery")
        .update({ active })
        .eq("id", item.id);
      if (error) throw error;
      toast(active ? "Image is now visible." : "Image is now hidden.");
      router.refresh();
    } catch {
      toast("Could not update the image. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function move(item: GalleryItem, direction: -1 | 1) {
    const index = items.findIndex((candidate) => candidate.id === item.id);
    const target = items[index + direction];
    if (!target) return;

    setBusyId(item.id);
    try {
      const supabase = createClient();
      await supabase.from("gallery").update({ sort_order: target.sort_order }).eq("id", item.id);
      await supabase.from("gallery").update({ sort_order: item.sort_order }).eq("id", target.id);
      toast("Image reordered.");
      router.refresh();
    } catch {
      toast("Could not reorder the image. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <button type="button" onClick={openAdd} className="btn btn-primary btn-md">
        <ImagePlus size={16} />
        Add Image
      </button>

      {items.length === 0 && (
        <div className="card p-10 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            The gallery is empty
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">
            Upload photos of your arrangements to show them on the public
            gallery page.
          </p>
          <button type="button" onClick={openAdd} className="btn btn-primary btn-md mt-5">
            <ImagePlus size={16} />
            Upload your first image
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {items.map((item, index) => (
          <div
            key={item.id}
            className={cn(
              "group relative overflow-hidden rounded-2xl border border-line bg-cream",
              !item.active && "opacity-60"
            )}
          >
            <RemoteImage
              src={item.image_url}
              alt={item.title ?? "Gallery image"}
              className="aspect-square w-full"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-3 pt-9">
              <p className="pointer-events-auto truncate text-sm font-semibold text-white">
                {item.title ?? "Untitled"}
              </p>
              {item.tag && (
                <p className="truncate text-[11px] text-white/70">{item.tag}</p>
              )}
              <div className="pointer-events-auto mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="btn btn-sm !px-2.5 !py-1 !text-[11px] bg-white/90 text-ink shadow-soft hover:bg-white"
                  aria-label={`Edit ${item.title ?? "image"}`}
                >
                  <Pencil size={12} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(item)}
                  className="btn btn-sm !px-2.5 !py-1 !text-[11px] bg-danger text-white shadow-soft hover:bg-danger/85"
                  aria-label={`Delete ${item.title ?? "image"}`}
                >
                  <Trash2 size={12} />
                </button>
                <label className="flex cursor-pointer items-center gap-1.5 rounded-md bg-white/90 px-2 py-[5px] text-[11px] font-semibold text-ink shadow-soft">
                  <input
                    type="checkbox"
                    checked={item.active}
                    onChange={(event) => toggleActive(item, event.target.checked)}
                    disabled={busyId === item.id}
                    className="h-3.5 w-3.5 accent-[var(--brand-primary)]"
                  />
                  Visible
                </label>
              </div>
            </div>

            <div className="absolute right-2 top-2 flex gap-1.5">
              <button
                type="button"
                onClick={() => move(item, -1)}
                disabled={index === 0 || busyId === item.id}
                aria-label="Move up"
                className="btn btn-sm !p-2 !rounded-lg bg-white/90 text-ink shadow-soft disabled:opacity-40"
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                onClick={() => move(item, 1)}
                disabled={index === items.length - 1 || busyId === item.id}
                aria-label="Move down"
                className="btn btn-sm !p-2 !rounded-lg bg-white/90 text-ink shadow-soft disabled:opacity-40"
              >
                <ArrowDown size={14} />
              </button>
            </div>

            {item.featured && (
              <span className="badge badge-featured absolute left-2 top-2 !bg-white/90">
                <Star size={11} />
                Featured
              </span>
            )}
            {busyId === item.id && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                <Loader2 size={20} className="animate-spin text-primary" />
              </div>
            )}
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={draft.id ? "Edit Image" : "Add Image"}
        wide
      >
        <div className="space-y-5">
          <ImageUpload
            bucket="gallery"
            value={draft.image_url}
            onChange={(url) => setDraft({ ...draft, image_url: url })}
            hint="Recommended: a square or portrait photo."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gallery-title" className="label">
                Title (optional)
              </label>
              <input
                id="gallery-title"
                type="text"
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                placeholder="e.g. Anniversary Bouquet"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="gallery-tag" className="label">
                Tag / category (optional)
              </label>
              <input
                id="gallery-tag"
                type="text"
                value={draft.tag}
                onChange={(event) => setDraft({ ...draft, tag: event.target.value })}
                placeholder="e.g. Weddings"
                className="input"
              />
            </div>
          </div>
          <div>
            <label htmlFor="gallery-caption" className="label">
              Caption (optional)
            </label>
            <textarea
              id="gallery-caption"
              rows={3}
              value={draft.caption}
              onChange={(event) => setDraft({ ...draft, caption: event.target.value })}
              placeholder="A short description of this photo…"
              className="input resize-y"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle
              checked={draft.featured}
              onChange={(featured) => setDraft({ ...draft, featured })}
              label="Featured"
              description="Featured images appear first"
            />
            <Toggle
              checked={draft.active}
              onChange={(active) => setDraft({ ...draft, active })}
              label="Visible"
              description="Hidden from the public website when off"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn btn-outline btn-md"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary btn-md"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving…
                </>
              ) : draft.id ? (
                "Save Changes"
              ) : (
                "Add Image"
              )}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete image?"
        message="This image will be permanently removed from the gallery and storage."
      />
    </div>
  );
}