import { toEmbeddableMapUrl } from "@/lib/utils";

export default function MapEmbed({
  mapsUrl,
  address,
  className,
}: {
  mapsUrl: string | null;
  address?: string | null;
  className?: string;
}) {
  const embedUrl = toEmbeddableMapUrl(mapsUrl);

  if (!embedUrl) return null;

  return (
    <div
      className={`card overflow-hidden !rounded-3xl ${className ?? ""}`}
    >
      <iframe
        src={embedUrl}
        title={`Map to ${address ?? "our location"}`}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className="h-72 w-full border-0 md:h-96"
      />
    </div>
  );
}