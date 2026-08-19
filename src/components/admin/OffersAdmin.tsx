"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Percent,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn, formatDate, slugify } from "@/lib/utils";
import { isSupabaseStorageUrl, removeStoredImage } from "@/lib/storage";
import type { Offer } from "@/lib/types";
import { useToast } from "@/components/admin/Toast";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Modal from "@/components/admin/Modal";
import ImageUpload from "@/components/admin/ImageUpload";
import Toggle from "@/components/admin/Toggle";
import RemoteImage from "@/components/admin/RemoteImage";

type Draft = {
  id?: string;
  title: string;
  slug: string;
  slugTouched: boolean;
  description: string;
  discount: string;
  cta_text: string;
  cta_link: string;
  starts_at: string;
  ends_at: string;
  image_url: string | null;
  active: boolean;
  featured: boolean;
  sort_order: string;
};

const EMPTY_DRAFT: Draft = {
  title: "",
  slug: "",
  slugTouched: false,
  description: "",
  discount: "",
  cta_text: "",
  cta_link: "",
  starts_at: "",
  ends_at: "",
  image_url: null,
  active: true,
  featured: false,
  sort_order: "0",
};

function toDatetimeLocal(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toIsoOrNull(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export default function OffersAdmin({ offers }: { offers: Offer[] }) {
  const router = useRouter();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Offer | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return offers;
    return offers.filter(
      (offer) =>
        offer.title.toLowerCase().includes(term) ||
        (offer.discount ?? "").toLowerCase().includes(term)
    );
  }, [offers, search]);

  function openAdd() {
    setError(null);
    setDraft({
      ...EMPTY_DRAFT,
      sort_order: String(
        offers.reduce((max, o) => Math.max(max, o.sort_order), -1) + 1
      ),
    });
    setModalOpen(true);
  }

  function openEdit(offer: Offer) {
    setError(null);
    setDraft({
      id: offer.id,
      title: offer.title,
      slug: offer.slug,
      slugTouched: true,
      description: offer.description ?? "",
      discount: offer.discount ?? "",
      cta_text: offer.cta_text ?? "",
      cta_link: offer.cta_link ?? "",
      starts_at: toDatetimeLocal(offer.starts_at),
      ends_at: toDatetimeLocal(offer.ends_at),
      image_url: offer.image_url,
      active: offer.active,
      featured: offer.featured,
      sort_order: String(offer.sort_order),
    });
    setModalOpen(true);
  }

  async function ensureUniqueSlug(base: string, ignoreId?: string) {
    const supabase = createClient();
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate = attempt === 0 ? base : `${base}-${attempt + 1}`;
      let query = supabase.from("offers").select("id").eq("slug", candidate);
      if (ignoreId) query = query.neq("id", ignoreId);
      const { data } = await query.maybeSingle();
      if (!data) return candidate;
    }
    return `${base}-${Date.now()}`;
  }

  async function handleSave() {
    setError(null);
    if (!draft.title.trim()) {
      setError("Offer title is required.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const baseSlug =
        draft.slug.trim() || slugify(draft.title) || `offer-${Date.now()}`;
      const finalSlug = await ensureUniqueSlug(baseSlug, draft.id);

      const payload = {
        title: draft.title.trim(),
        slug: finalSlug,
        description: draft.description.trim() || null,
        discount: draft.discount.trim() || null,
        cta_text: draft.cta_text.trim() || null,
        cta_link: draft.cta_link.trim() || null,
        starts_at: toIsoOrNull(draft.starts_at),
        ends_at: toIsoOrNull(draft.ends_at),
        image_url: draft.image_url,
        active: draft.active,
        featured: draft.featured,
        sort_order: Number(draft.sort_order) || 0,
      };

      if (draft.id) {
        const { error: updateError } = await supabase
          .from("offers")
          .update(payload)
          .eq("id", draft.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("offers")
          .insert(payload);
        if (insertError) throw insertError;
      }

      toast(draft.id ? "Offer updated." : "Offer added.");
      setModalOpen(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes("duplicate key")
          ? "Another offer already uses this slug. Please change it."
          : "Could not save the offer. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("offers")
        .delete()
        .eq("id", deleting.id);
      if (error) throw error;

      if (deleting.image_url && isSupabaseStorageUrl(deleting.image_url)) {
        try {
          await removeStoredImage(deleting.image_url);
        } catch {
          // Best effort.
        }
      }

      toast(`"${deleting.title}" was deleted.`);
      router.refresh();
    } catch {
      toast("Could not delete the offer. Please try again.", "error");
    }
  }

  async function toggleActive(offer: Offer, active: boolean) {
    setBusyId(offer.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("offers")
        .update({ active })
        .eq("id", offer.id);
      if (error) throw error;
      toast(
        active
          ? `"${offer.title}" is now live on the website.`
          : `"${offer.title}" is now hidden.`
      );
      router.refresh();
    } catch {
      toast("Could not update the offer. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function move(offer: Offer, direction: -1 | 1) {
    const index = offers.findIndex((o) => o.id === offer.id);
    const target = offers[index + direction];
    if (!target) return;

    setBusyId(offer.id);
    try {
      const supabase = createClient();
      await supabase
        .from("offers")
        .update({ sort_order: target.sort_order })
        .eq("id", offer.id);
      await supabase
        .from("offers")
        .update({ sort_order: offer.sort_order })
        .eq("id", target.id);
      toast("Offer reordered.");
      router.refresh();
    } catch {
      toast("Could not reorder the offer. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/60"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search offers…"
            className="input !pl-9"
            aria-label="Search offers"
          />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn btn-primary btn-md"
        >
          <Plus size={16} />
          Add Offer
        </button>
      </div>

      <p className="text-sm text-ink-soft">
        {filtered.length} of {offers.length} offers
      </p>

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Percent size={20} />
            </span>
            <p className="font-display text-lg font-semibold text-ink">
              {offers.length === 0 ? "No offers yet" : "No matches"}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {offers.length === 0
                ? "Publish seasonal deals, discounts and promotions."
                : "Try a different search term."}
            </p>
            {offers.length === 0 && (
              <button
                type="button"
                onClick={openAdd}
                className="btn btn-primary btn-md mt-5"
              >
                <Plus size={16} />
                Add Offer
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-xs uppercase tracking-wider text-ink-soft">
                  <th className="px-5 py-3.5 font-semibold">Offer</th>
                  <th className="px-5 py-3.5 font-semibold">Discount</th>
                  <th className="px-5 py-3.5 font-semibold">Runs</th>
                  <th className="px-5 py-3.5 font-semibold">Order</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((offer, index) => (
                  <tr
                    key={offer.id}
                    className="transition-colors hover:bg-cream/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <RemoteImage
                          src={offer.image_url}
                          alt={offer.title}
                          className="h-12 w-12 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openEdit(offer)}
                            className="block max-w-[260px] truncate text-left font-semibold text-ink hover:text-primary"
                          >
                            {offer.title}
                          </button>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            {offer.featured && (
                              <span className="badge badge-featured">
                                <Star size={11} />
                                Featured
                              </span>
                            )}
                            {offer.description && (
                              <span className="max-w-[240px] truncate text-xs text-ink-soft">
                                {offer.description}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-primary">
                      {offer.discount ?? (
                        <span className="text-ink-soft/60">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-soft">
                      <div>
                        {offer.starts_at
                          ? formatDate(offer.starts_at)
                          : "Anytime"}
                        {" – "}
                        {offer.ends_at ? formatDate(offer.ends_at) : "Ongoing"}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">
                      <div className="flex items-center gap-1.5">
                        <span>{offer.sort_order}</span>
                        <button
                          type="button"
                          onClick={() => move(offer, -1)}
                          disabled={index === 0 || busyId === offer.id}
                          aria-label="Move up"
                          className="btn btn-sm !p-1.5 !rounded-lg btn-ghost disabled:opacity-40"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(offer, 1)}
                          disabled={
                            index === filtered.length - 1 ||
                            busyId === offer.id
                          }
                          aria-label="Move down"
                          className="btn btn-sm !p-1.5 !rounded-lg btn-ghost disabled:opacity-40"
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={offer.active}
                          onChange={(event) =>
                            toggleActive(offer, event.target.checked)
                          }
                          disabled={busyId === offer.id}
                          aria-label={`Toggle ${offer.title} visibility`}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span
                          className={cn(
                            "badge",
                            offer.active ? "badge-success" : "badge-muted"
                          )}
                        >
                          {busyId === offer.id ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : offer.active ? (
                            "Live"
                          ) : (
                            "Hidden"
                          )}
                        </span>
                      </label>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(offer)}
                          className="btn btn-sm btn-soft"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(offer)}
                          className="btn btn-sm btn-outline !border-danger/30 !text-danger hover:!bg-danger/5"
                          aria-label={`Delete ${offer.title}`}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={draft.id ? "Edit Offer" : "Add Offer"}
        wide
      >
        <div className="space-y-5">
          <ImageUpload
            bucket="offers"
            value={draft.image_url}
            onChange={(url) => setDraft({ ...draft, image_url: url })}
            hint="Optional banner/photo for the offer."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="offer-title" className="label">
                Title <span className="text-danger">*</span>
              </label>
              <input
                id="offer-title"
                type="text"
                required
                value={draft.title}
                onChange={(event) => {
                  const value = event.target.value;
                  setDraft((current) => ({
                    ...current,
                    title: value,
                    slug: current.slugTouched
                      ? current.slug
                      : slugify(value),
                  }));
                }}
                placeholder="e.g. Diwali Special — 20% off"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="offer-slug" className="label">
                Slug (URL)
              </label>
              <input
                id="offer-slug"
                type="text"
                value={draft.slug}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    slug: event.target.value,
                    slugTouched: true,
                  })
                }
                placeholder="auto-generated"
                className="input font-mono text-[13px]"
              />
            </div>

            <div>
              <label htmlFor="offer-discount" className="label">
                Discount label
              </label>
              <input
                id="offer-discount"
                type="text"
                value={draft.discount}
                onChange={(event) =>
                  setDraft({ ...draft, discount: event.target.value })
                }
                placeholder="e.g. 20% OFF, ₹500 off"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="offer-starts" className="label">
                Starts (optional)
              </label>
              <input
                id="offer-starts"
                type="datetime-local"
                value={draft.starts_at}
                onChange={(event) =>
                  setDraft({ ...draft, starts_at: event.target.value })
                }
                className="input"
              />
            </div>

            <div>
              <label htmlFor="offer-ends" className="label">
                Ends (optional)
              </label>
              <input
                id="offer-ends"
                type="datetime-local"
                value={draft.ends_at}
                onChange={(event) =>
                  setDraft({ ...draft, ends_at: event.target.value })
                }
                className="input"
              />
            </div>

            <div>
              <label htmlFor="offer-cta-text" className="label">
                Button text
              </label>
              <input
                id="offer-cta-text"
                type="text"
                value={draft.cta_text}
                onChange={(event) =>
                  setDraft({ ...draft, cta_text: event.target.value })
                }
                placeholder="e.g. Shop the sale"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="offer-cta-link" className="label">
                Button link
              </label>
              <input
                id="offer-cta-link"
                type="text"
                value={draft.cta_link}
                onChange={(event) =>
                  setDraft({ ...draft, cta_link: event.target.value })
                }
                placeholder="/products or https://…"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="offer-order" className="label">
                Display order
              </label>
              <input
                id="offer-order"
                type="number"
                value={draft.sort_order}
                onChange={(event) =>
                  setDraft({ ...draft, sort_order: event.target.value })
                }
                className="input"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="offer-description" className="label">
                Description
              </label>
              <textarea
                id="offer-description"
                rows={3}
                value={draft.description}
                onChange={(event) =>
                  setDraft({ ...draft, description: event.target.value })
                }
                placeholder="What is the offer? Any conditions?"
                className="input resize-y"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle
              checked={draft.featured}
              onChange={(featured) => setDraft({ ...draft, featured })}
              label="Featured"
              description="Highlight this offer on the homepage"
            />
            <Toggle
              checked={draft.active}
              onChange={(active) => setDraft({ ...draft, active })}
              label="Live on website"
              description="Hidden when off, or outside its dates"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-danger/25 bg-danger/5 px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}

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
                "Add Offer"
              )}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete offer?"
        message={`"${deleting?.title ?? ""}" will be permanently removed.`}
      />
    </div>
  );
}
