"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wrench,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn, slugify } from "@/lib/utils";
import { isSupabaseStorageUrl, removeStoredImage } from "@/lib/storage";
import type { Service } from "@/lib/types";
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
  icon: string;
  image_url: string | null;
  price_note: string;
  active: boolean;
  sort_order: string;
};

const EMPTY_DRAFT: Draft = {
  title: "",
  slug: "",
  slugTouched: false,
  description: "",
  icon: "",
  image_url: null,
  price_note: "",
  active: true,
  sort_order: "0",
};

export default function ServicesAdmin({ services }: { services: Service[] }) {
  const router = useRouter();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Service | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return services;
    return services.filter(
      (service) =>
        service.title.toLowerCase().includes(term) ||
        (service.description ?? "").toLowerCase().includes(term)
    );
  }, [services, search]);

  function openAdd() {
    setError(null);
    setDraft({
      ...EMPTY_DRAFT,
      sort_order: String(
        services.reduce((max, s) => Math.max(max, s.sort_order), -1) + 1
      ),
    });
    setModalOpen(true);
  }

  function openEdit(service: Service) {
    setError(null);
    setDraft({
      id: service.id,
      title: service.title,
      slug: service.slug,
      slugTouched: true,
      description: service.description ?? "",
      icon: service.icon ?? "",
      image_url: service.image_url,
      price_note: service.price_note ?? "",
      active: service.active,
      sort_order: String(service.sort_order),
    });
    setModalOpen(true);
  }

  async function ensureUniqueSlug(base: string, ignoreId?: string) {
    const supabase = createClient();
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate = attempt === 0 ? base : `${base}-${attempt + 1}`;
      let query = supabase.from("services").select("id").eq("slug", candidate);
      if (ignoreId) query = query.neq("id", ignoreId);
      const { data } = await query.maybeSingle();
      if (!data) return candidate;
    }
    return `${base}-${Date.now()}`;
  }

  async function handleSave() {
    setError(null);
    if (!draft.title.trim()) {
      setError("Service title is required.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const baseSlug =
        draft.slug.trim() || slugify(draft.title) || `service-${Date.now()}`;
      const finalSlug = await ensureUniqueSlug(baseSlug, draft.id);

      const payload = {
        title: draft.title.trim(),
        slug: finalSlug,
        description: draft.description.trim() || null,
        icon: draft.icon.trim() || null,
        image_url: draft.image_url,
        price_note: draft.price_note.trim() || null,
        active: draft.active,
        sort_order: Number(draft.sort_order) || 0,
      };

      if (draft.id) {
        const { error: updateError } = await supabase
          .from("services")
          .update(payload)
          .eq("id", draft.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("services")
          .insert(payload);
        if (insertError) throw insertError;
      }

      toast(draft.id ? "Service updated." : "Service added.");
      setModalOpen(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes("duplicate key")
          ? "Another service already uses this slug. Please change it."
          : "Could not save the service. Please try again."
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
        .from("services")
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
      toast("Could not delete the service. Please try again.", "error");
    }
  }

  async function toggleActive(service: Service, active: boolean) {
    setBusyId(service.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("services")
        .update({ active })
        .eq("id", service.id);
      if (error) throw error;
      toast(
        active
          ? `"${service.title}" is now visible on the website.`
          : `"${service.title}" is now hidden.`
      );
      router.refresh();
    } catch {
      toast("Could not update the service. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function move(service: Service, direction: -1 | 1) {
    const index = services.findIndex((s) => s.id === service.id);
    const target = services[index + direction];
    if (!target) return;

    setBusyId(service.id);
    try {
      const supabase = createClient();
      await supabase
        .from("services")
        .update({ sort_order: target.sort_order })
        .eq("id", service.id);
      await supabase
        .from("services")
        .update({ sort_order: service.sort_order })
        .eq("id", target.id);
      toast("Service reordered.");
      router.refresh();
    } catch {
      toast("Could not reorder the service. Please try again.", "error");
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
            placeholder="Search services…"
            className="input !pl-9"
            aria-label="Search services"
          />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn btn-primary btn-md"
        >
          <Plus size={16} />
          Add Service
        </button>
      </div>

      <p className="text-sm text-ink-soft">
        {filtered.length} of {services.length} services
      </p>

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Wrench size={20} />
            </span>
            <p className="font-display text-lg font-semibold text-ink">
              {services.length === 0 ? "No services yet" : "No matches"}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {services.length === 0
                ? "Add the services you offer — delivery, weddings, subscriptions…"
                : "Try a different search term."}
            </p>
            {services.length === 0 && (
              <button
                type="button"
                onClick={openAdd}
                className="btn btn-primary btn-md mt-5"
              >
                <Plus size={16} />
                Add Service
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-xs uppercase tracking-wider text-ink-soft">
                  <th className="px-5 py-3.5 font-semibold">Service</th>
                  <th className="px-5 py-3.5 font-semibold">Price note</th>
                  <th className="px-5 py-3.5 font-semibold">Order</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((service, index) => (
                  <tr
                    key={service.id}
                    className="transition-colors hover:bg-cream/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <RemoteImage
                          src={service.image_url}
                          alt={service.title}
                          className="h-12 w-12 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openEdit(service)}
                            className="block max-w-[280px] truncate text-left font-semibold text-ink hover:text-primary"
                          >
                            {service.title}
                          </button>
                          {service.description && (
                            <p className="max-w-[320px] truncate text-xs text-ink-soft">
                              {service.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">
                      {service.price_note ?? (
                        <span className="text-ink-soft/60">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">
                      <div className="flex items-center gap-1.5">
                        <span>{service.sort_order}</span>
                        <button
                          type="button"
                          onClick={() => move(service, -1)}
                          disabled={index === 0 || busyId === service.id}
                          aria-label="Move up"
                          className="btn btn-sm !p-1.5 !rounded-lg btn-ghost disabled:opacity-40"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(service, 1)}
                          disabled={
                            index === filtered.length - 1 ||
                            busyId === service.id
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
                          checked={service.active}
                          onChange={(event) =>
                            toggleActive(service, event.target.checked)
                          }
                          disabled={busyId === service.id}
                          aria-label={`Toggle ${service.title} visibility`}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span
                          className={cn(
                            "badge",
                            service.active
                              ? "badge-success"
                              : "badge-muted"
                          )}
                        >
                          {busyId === service.id ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : service.active ? (
                            "Active"
                          ) : (
                            "Inactive"
                          )}
                        </span>
                      </label>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(service)}
                          className="btn btn-sm btn-soft"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(service)}
                          className="btn btn-sm btn-outline !border-danger/30 !text-danger hover:!bg-danger/5"
                          aria-label={`Delete ${service.title}`}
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
        title={draft.id ? "Edit Service" : "Add Service"}
        wide
      >
        <div className="space-y-5">
          <ImageUpload
            bucket="services"
            value={draft.image_url}
            onChange={(url) => setDraft({ ...draft, image_url: url })}
            hint="Optional photo shown alongside the service."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="service-title" className="label">
                Title <span className="text-danger">*</span>
              </label>
              <input
                id="service-title"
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
                placeholder="e.g. Wedding Flower Package"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="service-slug" className="label">
                Slug (URL)
              </label>
              <input
                id="service-slug"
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
              <label htmlFor="service-order" className="label">
                Display order
              </label>
              <input
                id="service-order"
                type="number"
                value={draft.sort_order}
                onChange={(event) =>
                  setDraft({ ...draft, sort_order: event.target.value })
                }
                className="input"
              />
            </div>

            <div>
              <label htmlFor="service-price" className="label">
                Price note (optional)
              </label>
              <input
                id="service-price"
                type="text"
                value={draft.price_note}
                onChange={(event) =>
                  setDraft({ ...draft, price_note: event.target.value })
                }
                placeholder="From ₹1,999"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="service-icon" className="label">
                Icon name (optional)
              </label>
              <input
                id="service-icon"
                type="text"
                value={draft.icon}
                onChange={(event) =>
                  setDraft({ ...draft, icon: event.target.value })
                }
                placeholder="e.g. sparkles"
                className="input"
              />
              <p className="hint-text">
                Any short label; the website falls back to a default icon.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="service-description" className="label">
                Description
              </label>
              <textarea
                id="service-description"
                rows={4}
                value={draft.description}
                onChange={(event) =>
                  setDraft({ ...draft, description: event.target.value })
                }
                placeholder="What does this service include?"
                className="input resize-y"
              />
            </div>
          </div>

          <Toggle
            checked={draft.active}
            onChange={(active) => setDraft({ ...draft, active })}
            label="Visible on website"
            description="Turn off to hide from the public site"
          />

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
                "Add Service"
              )}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete service?"
        message={`"${deleting?.title ?? ""}" will be permanently removed.`}
      />
    </div>
  );
}
