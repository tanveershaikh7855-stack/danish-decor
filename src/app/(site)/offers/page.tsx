import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Percent } from "lucide-react";
import { getOffers } from "@/lib/data";
import { getSettingsWithDefaults } from "@/lib/settings";
import SectionHeading from "@/components/site/SectionHeading";
import EmptyState from "@/components/site/EmptyState";
import SiteImage from "@/components/site/SiteImage";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsWithDefaults();
  return {
    title: `${settings.offers_title} · ${settings.business_name}`,
    description: `Current promotions and special offers at ${settings.business_name}.`,
  };
}

export default async function OffersPage() {
  const [offers, settings] = await Promise.all([
    getOffers(),
    getSettingsWithDefaults(),
  ]);

  return (
    <section className="section-pad">
      <div className="container-site">
        <SectionHeading
          eyebrow="Limited Time"
          title={settings.offers_title}
          subtitle="Every deal we're running right now."
        />

        {offers.length === 0 ? (
          <EmptyState
            title="No offers right now"
            message="New promotions land here as soon as they go live."
            icon={<Percent size={26} />}
            action={{ label: "Browse products", href: "/products" }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className="card card-hover flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] bg-cream-dark">
                  <SiteImage
                    src={offer.image_url}
                    alt={offer.title}
                    fill
                    className="aspect-[16/10] w-full"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  {offer.discount && (
                    <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-lift">
                      {offer.discount}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {offer.title}
                  </h3>
                  {offer.description && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
                      {offer.description}
                    </p>
                  )}
                  {offer.ends_at && (
                    <p className="mt-3 text-xs font-medium text-ink-soft">
                      Ends {formatDate(offer.ends_at)}
                    </p>
                  )}
                  {(offer.cta_text || offer.cta_link) && (
                    <Link
                      href={offer.cta_link || "/products"}
                      className="btn btn-outline btn-md mt-5 self-start"
                    >
                      {offer.cta_text || "See details"}
                      <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
