"use client";

import { useState } from "react";
import Image from "next/image";
import { Link2 } from "lucide-react";

/**
 * Renders an image from any URL with graceful fallback.
 * Used across the admin dashboard (table thumbnails, previews).
 */
export default function RemoteImage({
  src,
  alt,
  className,
  fill,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fill?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-cream-dark text-ink-soft/40 ${className ?? ""}`}
        role="img"
        aria-label={alt}
      >
        <Link2 className="h-6 w-6" />
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        onError={() => setFailed(true)}
        className={`object-cover ${className ?? ""}`}
        unoptimized
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={400}
      height={400}
      onError={() => setFailed(true)}
      className={`object-cover ${className ?? ""}`}
      unoptimized
    />
  );
}