import { createClient } from "@/lib/supabase/client";
import { supabaseUrl } from "@/lib/env";
import type { ImageUploadSource } from "@/lib/types";

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif", "image/svg+xml"];

export function validateImage(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Please choose a PNG, JPG, WEBP, GIF, AVIF or SVG image.";
  }
  return null;
}

export function getPublicUrl(bucket: string, path: string): string {
  const { data } = createClient().storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadImage(
  bucket: ImageUploadSource,
  file: File
): Promise<UploadResult> {
  const invalid = validateImage(file);
  if (invalid) return { ok: false, error: invalid };

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ALLOWED_TYPES.includes(`image/${ext}`) || ext === "svg" ? ext : "jpg";
  const path = `${crypto.randomUUID()}.${safeExt}`;

  try {
    const { data, error } = await createClient()
      .storage.from(bucket)
      .upload(path, file, { upsert: false, contentType: file.type });

    if (error) {
      return {
        ok: false,
        error:
          error.message === "The resource already exists"
            ? "A file with this name already exists. Please try again."
            : `Upload failed: ${error.message}`,
      };
    }

    return { ok: true, url: getPublicUrl(bucket, data.path) };
  } catch {
    return {
      ok: false,
      error: "Upload failed. Please check your connection and try again.",
    };
  }
}

/**
 * Removes a storage object. Ignores failures for objects that no
 * longer exist (e.g. already deleted manually in the dashboard).
 */
export async function removeStoredImage(url: string): Promise<void> {
  const parsed = storagePathFromUrl(url);
  if (!parsed) return;

  const { error } = await createClient().storage.from(parsed.bucket).remove([parsed.path]);
  if (error && !error.message.includes("not found")) {
    console.error("Failed to remove stored image:", error.message);
  }
}

export function storagePathFromUrl(
  url: string
): { bucket: string; path: string } | null {
  try {
    const u = new URL(url);
    const marker = "/storage/v1/object/public/";
    const index = u.href.indexOf(marker);
    if (index === -1) return null;
    const rest = u.href.slice(index + marker.length).split("/");
    if (rest.length < 2) return null;
    const bucket = rest[0];
    const path = rest.slice(1).join("/");
    return { bucket, path };
  } catch {
    return null;
  }
}

export function isSupabaseStorageUrl(url: string): boolean {
  if (!url) return false;
  try {
    return new URL(url).hostname.endsWith("supabase.co");
  } catch {
    return false;
  }
}

export { supabaseUrl };