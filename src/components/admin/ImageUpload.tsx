"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCcw, Trash2, UploadCloud } from "lucide-react";
import { uploadImage, removeStoredImage, isSupabaseStorageUrl } from "@/lib/storage";
import type { ImageUploadSource } from "@/lib/types";
import RemoteImage from "@/components/admin/RemoteImage";

export default function ImageUpload({
  bucket,
  value,
  onChange,
  hint,
  aspectClassName = "aspect-video w-full",
}: {
  bucket: ImageUploadSource;
  value: string | null;
  onChange: (url: string | null) => void;
  hint?: string;
  aspectClassName?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const result = await uploadImage(bucket, file);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      // Replace: remove the old stored object if it lives in Supabase.
      if (value && isSupabaseStorageUrl(value)) {
        try {
          await removeStoredImage(value);
        } catch {
          // Non-fatal; record still points at the new image.
        }
      }
      onChange(result.url);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    setError(null);
    setRemoving(true);
    try {
      if (value && isSupabaseStorageUrl(value)) {
        await removeStoredImage(value);
      }
      onChange(null);
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-dashed border-line bg-cream/50">
        <RemoteImage src={value} alt="Upload preview" fill className={aspectClassName} />

        {!value && !uploading && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              <ImagePlus size={20} />
            </span>
            Choose an image
          </button>
        )}

        {uploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/70 text-sm font-medium text-ink backdrop-blur-sm">
            <Loader2 size={22} className="animate-spin text-primary" />
            Uploading…
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || removing}
          className="btn btn-sm btn-soft"
        >
          <UploadCloud size={14} />
          {value ? "Replace image" : "Upload image"}
        </button>
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading || removing}
            className="btn btn-sm btn-outline !border-danger/30 !text-danger hover:!bg-danger/5"
          >
            {removing ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
            Remove
          </button>
        )}
        {value && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading || removing}
            className="btn btn-sm btn-ghost"
            aria-label="Re-upload image"
          >
            <RefreshCcw size={14} />
          </button>
        )}
      </div>

      {error && <p className="error-text">{error}</p>}
      {hint && !error && <p className="hint-text">{hint}</p>}
    </div>
  );
}