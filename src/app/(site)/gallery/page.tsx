import type { Metadata } from "next";
import Link from "next/link";
import { Camera } from "lucide-react";
import { getGallery } from "@/lib/data";
import SiteImage from "@/components/site/SiteImage";
import EmptyState from "@/components/site/EmptyState";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Gallery",
    description:
      "A gallery of fresh flowers, bouquets and arrangements from our studio.",
  };
}

export default async function GalleryPage() {
  const gallery = await getGallery();

  const featured = gallery.filter((item) => item.featured);
  const rest = gallery.filter((item) => !item.featured);
  const ordered = [...featured, ...rest];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-soft via-cream to-accent-soft">
        <div className="container-site py-14 text-center md:py-20">
          <p className="badge badge-featured mb-4 !px-4 !py-1.5 !text-xs !uppercase !tracking-[0.2em]">
            Studio Moments
          </p>
          <h1 className="font-display text-4xl font-semibold text-ink md:text-5xl">
            Gallery
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-ink-soft">
            Recent arrangements, events and behind-the-scenes moments from our studio.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          {ordered.length === 0 ? (
            <EmptyState
              title="The gallery is empty"
              message="Images will appear here once the admin uploads them."
              action={{ label: "Browse products", href: "/products" }}
            />
          ) : (
            <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
              {ordered.map((item, index) => (
                <figure
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl bg-cream-dark break-inside-avoid"
                >
                  <SiteImage
                    src={item.image_url}
                    alt={item.title ?? `Gallery image ${index + 1}`}
                    fill
                    className="aspect-[3/4] w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                  {(item.title || item.caption || item.tag) && (
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-4 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {item.tag && (
                        <span className="badge badge-featured mb-1.5 !bg-white/90">
                          {item.tag}
                        </span>
                      )}
                      {item.title && (
                        <p className="font-display text-base font-semibold text-white">
                          {item.title}
                        </p>
                      )}
                      {item.caption && (
                        <p className="mt-1 line-clamp-2 text-xs text-white/80">
                          {item.caption}
                        </p>
                      )}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link href="/contact" className="btn btn-outline btn-md">
              <Camera size={16} />
              Visit us or enquire about a custom arrangement
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}