export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatPrice(value: number | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  return value.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
}

export function formatDate(value: string): string {
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return value;
  }
}

export function formatDateTime(value: string): string {
  try {
    return new Date(value).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

export function truncate(value: string, max = 110): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max).trimEnd()}…`;
}

/** Tries to turn a Google Maps share URL into something we can embed in an iframe. */
export function toEmbeddableMapUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);

    if (url.hostname.includes("google") || url.hostname.includes("goo.gl") || url.hostname.includes("maps.app")) {
      // If we have coordinates "…/@lat,lng,…" use them directly.
      const coords = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      if (coords) {
        return `https://maps.google.com/maps?q=${coords[1]},${coords[2]}&z=15&output=embed`;
      }
      // Otherwise embed the place query if present.
      const place = url.pathname.match(/\/place\/([^/]+)/);
      if (place) {
        const q = decodeURIComponent(place[1]);
        if (q && q.split("@").length > 1) {
          const query = q.split("@")[0];
          return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
        }
      }
      const qParam = url.searchParams.get("q");
      if (qParam) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&z=15&output=embed`;
      }
      // Fallback: embed the full URL.
      return `https://maps.google.com/maps?q=${encodeURIComponent(url.href)}&output=embed`;
    }

    if (url.hostname === "maps.google.com" || url.hostname === "www.google.com") {
      const qParam = url.searchParams.get("q") ?? url.searchParams.get("query");
      if (qParam) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&z=15&output=embed`;
      }
      return `${url.href}${url.href.includes("?") ? "&" : "?"}output=embed`;
    }

    return null;
  } catch {
    return null;
  }
}

export function isValidColor(value: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}