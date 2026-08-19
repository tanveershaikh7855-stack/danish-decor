"use client";

import { useState } from "react";
import Image from "next/image";
import { Flower2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * next/image wrapper that renders a graceful branded placeholder
 * whenever an image URL is missing or fails to load (e.g. deleted).
 */
export default function SiteImage({
  src,
  alt,
  fill,
  className,
  imgClassName,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
}: {
  src?: string | null;
  alt: string;
  fill?: boolean;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-cream-dark text-ink-soft/50",
          className
        )}
        role="img"
        aria-label={alt}
      >
        <Flower2 className="h-10 w-10" />
      </div>
    );
  }

  const shared = {
    src,
    sizes,
    priority,
    onError: () => setFailed(true),
    className: cn("object-cover", imgClassName),
  };

  if (fill) {
    return (
      <div className={cn("relative", className)}>
        <Image {...shared} alt={alt} fill />
      </div>
    );
  }

  return (
    <Image
      {...shared}
      alt={alt}
      width={800}
      height={1000}
      className={cn("h-auto w-full object-cover", imgClassName)}
    />
  );
}