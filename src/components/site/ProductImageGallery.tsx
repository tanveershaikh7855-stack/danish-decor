"use client";

import { useState } from "react";
import SiteImage from "@/components/site/SiteImage";

export default function ProductImageGallery({
  mainImage,
  additionalImages,
  productName,
}: {
  mainImage: string | null;
  additionalImages: string[];
  productName: string;
}) {
  const images = [
    ...(mainImage ? [mainImage] : []),
    ...additionalImages.filter((url) => url !== mainImage),
  ];
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <SiteImage
        src={null}
        alt={productName}
        className="aspect-square w-full rounded-3xl"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl bg-cream-dark">
        <SiteImage
          src={images[active]}
          alt={productName}
          fill
          className="aspect-square w-full"
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1} of ${images.length}`}
              className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl transition-all ${
                index === active
                  ? "ring-2 ring-primary ring-offset-2"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <SiteImage
                src={image}
                alt={`${productName} image ${index + 1}`}
                fill
                className="aspect-square w-full"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}