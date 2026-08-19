import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { getServices } from "@/lib/data";
import { getSettingsWithDefaults } from "@/lib/settings";
import SectionHeading from "@/components/site/SectionHeading";
import EmptyState from "@/components/site/EmptyState";
import SiteImage from "@/components/site/SiteImage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsWithDefaults();
  return {
    title: `${settings.services_title} · ${settings.business_name}`,
    description: `The services offered by ${settings.business_name}.`,
  };
}

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([
    getServices(),
    getSettingsWithDefaults(),
  ]);

  return (
    <section className="section-pad">
      <div className="container-site">
        <SectionHeading
          eyebrow="What We Do"
          title={settings.services_title}
          subtitle="Everything we can help you with — from occasion arrangements to weekly deliveries."
        />

        {services.length === 0 ? (
          <EmptyState
            title="No services listed yet"
            message="Check back soon or get in touch to discuss what you need."
            icon={<Wrench size={26} />}
            action={{ label: "Contact us", href: "/contact" }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="card card-hover flex flex-col overflow-hidden"
              >
                {service.image_url && (
                  <div className="aspect-[16/10] bg-cream-dark">
                    <SiteImage
                      src={service.image_url}
                      alt={service.title}
                      fill
                      className="aspect-[16/10] w-full"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Wrench size={20} />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {service.title}
                  </h3>
                  {service.description && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
                      {service.description}
                    </p>
                  )}
                  {service.price_note && (
                    <p className="mt-4 text-sm font-semibold text-primary">
                      {service.price_note}
                    </p>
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
