import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Flower2,
  HeartHandshake,
  Leaf,
  MapPin,
  Phone,
  Sparkles,
  Timer,
  Wrench,
} from "lucide-react";
import { getSettingsWithDefaults } from "@/lib/settings";
import {
  getCategories,
  getFeaturedProducts,
  getGallery,
  getOffers,
  getProducts,
  getServices,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import {
  buildGeneralEnquiryMessage,
  buildPhoneLink,
  buildWhatsAppLink,
} from "@/lib/whatsapp";
import SectionHeading from "@/components/site/SectionHeading";
import ProductCard from "@/components/site/ProductCard";
import CategoryCard from "@/components/site/CategoryCard";
import MapEmbed from "@/components/site/MapEmbed";
import SiteImage from "@/components/site/SiteImage";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsWithDefaults();
  return {
    title: `${settings.business_name} — Premium Flowers & Arrangements`,
    description: settings.hero_subtitle,
    openGraph: {
      title: `${settings.business_name} — Premium Flowers & Arrangements`,
      description: settings.hero_subtitle,
    },
  };
}

const WHY_US = [
  {
    icon: Leaf,
    title: "Fresh Every Day",
    text: "We source seasonal blooms daily so every order is as fresh as it is beautiful.",
  },
  {
    icon: HeartHandshake,
    title: "Handcrafted Arrangements",
    text: "Each bouquet is designed by hand with care, colour and character in mind.",
  },
  {
    icon: Sparkles,
    title: "Made to Order",
    text: "Your flowers are arranged right before delivery — never sitting on a shelf.",
  },
  {
    icon: Timer,
    title: "On-Time Delivery",
    text: "Reliable delivery so your flowers arrive at the perfect moment.",
  },
];

export default async function HomePage() {
  const settings = await getSettingsWithDefaults();
  const [featured, categories, gallery, products, services, offers] =
    await Promise.all([
      getFeaturedProducts(8),
      getCategories(),
      getGallery(),
      getProducts({ limit: 4 }),
      getServices(),
      getOffers(),
    ]);

  const galleryPreview = gallery.slice(0, 8);
  const waLink = buildWhatsAppLink(
    settings.whatsapp,
    buildGeneralEnquiryMessage(settings.business_name)
  );
  const phoneLink = buildPhoneLink(settings.phone);

  return (
    <>
      {/* ============ Hero ============ */}
      <section className="grain relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-soft via-cream to-accent-soft" />
        <div
          className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full opacity-50 blur-3xl"
          style={{ background: "var(--brand-primary)" }}
        />
        <div
          className="absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full opacity-35 blur-3xl"
          style={{ background: "var(--brand-accent)" }}
        />
        {/* subtle decorative rings */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-0 flex justify-center opacity-40">
          <div className="h-[36rem] w-[36rem] rounded-full border border-ink/[0.04]" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-0 flex justify-center opacity-40">
          <div className="h-[52rem] w-[52rem] rounded-full border border-ink/[0.03]" />
        </div>

        <div className="container-site relative flex flex-col items-center py-20 text-center md:py-32">
          <p className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary shadow-soft backdrop-blur">
            <Flower2 size={13} />
            Premium Floral Studio
            <span className="divider-dot" />
            Est. Fresh Daily
          </p>
          <h1
            className="animate-fade-up max-w-3xl font-display text-4xl font-semibold leading-[1.08] text-ink md:text-[3.75rem] md:leading-[1.04]"
            style={{ animationDelay: "80ms" }}
          >
            {settings.hero_title}
          </h1>
          <p
            className="animate-fade-up mt-5 max-w-2xl text-base leading-relaxed text-ink-soft md:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            {settings.hero_subtitle}
          </p>
          <div
            className="animate-fade-up mt-9 flex flex-col items-center gap-3 sm:flex-row"
            style={{ animationDelay: "240ms" }}
          >
            <Link href={settings.cta_link || "/products"} className="btn btn-primary btn-lg">
              {settings.cta_text || "Browse Products"}
              <ArrowRight size={17} />
            </Link>
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Order on WhatsApp
              </a>
            )}
          </div>
          <div
            className="animate-fade-up mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-medium text-ink-soft"
            style={{ animationDelay: "320ms" }}
          >
            <span className="flex items-center gap-2">
              <Leaf size={15} className="text-primary" /> Fresh seasonal blooms
            </span>
            <span className="flex items-center gap-2">
              <HeartHandshake size={15} className="text-primary" /> Handcrafted with love
            </span>
            <span className="flex items-center gap-2">
              <Timer size={15} className="text-primary" /> On-time delivery
            </span>
          </div>
        </div>
      </section>

      {/* ============ Featured products ============ */}
      {featured.length > 0 && (
        <section className="section-pad">
          <div className="container-site">
            <SectionHeading
              eyebrow="Handpicked"
              title={settings.featured_title}
              subtitle="A selection of our most loved arrangements, ready to order."
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={settings.whatsapp}
                />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/products" className="btn btn-outline btn-md">
                View All Products
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ============ Categories ============ */}
      {categories.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-site">
            <SectionHeading
              eyebrow="Collections"
              title="Browse by Category"
              subtitle="From classic roses to seasonal specials — find the perfect arrangement."
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
            {categories.length > 6 && (
              <div className="mt-10 text-center">
                <Link href="/categories" className="btn btn-outline btn-md">
                  All Categories
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============ Offers ============ */}
      {offers.length > 0 && (
        <section className="section-pad">
          <div className="container-site">
            <SectionHeading
              eyebrow="Limited Time"
              title={settings.offers_title}
              subtitle="Fresh deals and seasonal promotions from the studio."
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {offers.slice(0, 6).map((offer) => (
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
            {offers.length > 6 && (
              <div className="mt-10 text-center">
                <Link href="/offers" className="btn btn-outline btn-md">
                  All Offers
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============ Services ============ */}
      {services.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-site">
            <SectionHeading
              eyebrow="What We Do"
              title={settings.services_title}
              subtitle="From weddings to weekly deliveries — how we can help."
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <div key={service.id} className="card p-6">
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Wrench size={22} />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {service.title}
                  </h3>
                  {service.description && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {service.description}
                    </p>
                  )}
                  {service.price_note && (
                    <p className="mt-3 text-sm font-semibold text-primary">
                      {service.price_note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ Why choose us ============ */}
      <section className="section-pad">
        <div className="container-site">
          <SectionHeading
            eyebrow="Why Danish Flower"
            title="Flowers, done properly"
            subtitle="Every order is handled the way we would want our own flowers handled."
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((item) => (
              <div key={item.title} className="card p-6">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <item.icon size={22} />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Gallery preview ============ */}
      {galleryPreview.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-site">
            <SectionHeading
              eyebrow="Our Work"
              title="From Our Studio"
              subtitle="A glimpse of recent arrangements and happy moments."
            />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {galleryPreview.map((item, index) => (
                <Link
                  key={item.id}
                  href="/gallery"
                  className={cn(
                    "group relative block overflow-hidden rounded-2xl bg-cream-dark",
                    index % 5 === 0 ? "aspect-square md:aspect-[3/4]" : "aspect-square"
                  )}
                >
                  <SiteImage
                    src={item.image_url}
                    alt={item.title ?? "Gallery image"}
                    fill
                    className="aspect-square w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.06]"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </Link>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/gallery" className="btn btn-outline btn-md">
                View Full Gallery
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ============ New arrivals ============ */}
      {products.length > 0 && (
        <section className="section-pad">
          <div className="container-site">
            <SectionHeading
              eyebrow="Just In"
              title="New Arrivals"
              subtitle="The latest flowers to land in the studio."
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={settings.whatsapp}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ Instagram ============ */}
      {settings.instagram && (
        <section className="section-pad bg-white">
          <div className="container-site">
            <SectionHeading
              eyebrow="Follow Us"
              title="Fresh on Instagram"
              subtitle="Daily flowers, behind-the-scenes and special offers."
            />
            <div className="mx-auto max-w-md">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-strong btn-lg w-full"
              >
                <InstagramGlyph className="h-5 w-5" />
                Follow @{extractHandle(settings.instagram)}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ============ Location ============ */}
      {(settings.google_maps || settings.address) && (
        <section className="section-pad">
          <div className="container-site">
            <SectionHeading
              eyebrow="Visit Us"
              title={settings.contact_title}
              subtitle="We would love to see you in the studio."
            />
            <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
              <MapEmbed mapsUrl={settings.google_maps} address={settings.address} />
              <div className="space-y-4">
                {settings.address && (
                  <div className="card flex items-start gap-4 p-6">
                    <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                      <MapPin size={20} />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">Address</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                        {settings.address}
                      </p>
                    </div>
                  </div>
                )}
                {settings.phone && (
                  <div className="card flex items-start gap-4 p-6">
                    <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                      <Phone size={20} />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">Call us</p>
                      <a
                        href={phoneLink}
                        className="mt-1 block text-sm text-primary hover:underline"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  <a
                    href={settings.google_maps ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-md"
                  >
                    <MapPin size={16} />
                    Get Directions
                  </a>
                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp btn-md"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Message Us
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function extractHandle(url: string): string {
  try {
    const path = new URL(url).pathname.replace(/^\/+|\/+$/g, "");
    return path || "us";
  } catch {
    return "us";
  }
}