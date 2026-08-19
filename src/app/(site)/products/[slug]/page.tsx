import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Sparkles } from "lucide-react";
import {
  getProductBySlug,
  getProductImages,
  getRelatedProducts,
} from "@/lib/data";
import { getSettingsWithDefaults } from "@/lib/settings";
import { formatPrice } from "@/lib/utils";
import { buildPhoneLink } from "@/lib/whatsapp";
import ProductImageGallery from "@/components/site/ProductImageGallery";
import ProductCard from "@/components/site/ProductCard";
import SectionHeading from "@/components/site/SectionHeading";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product not found" };
  }

  const description = product.description ?? `${product.name} — fresh from ${"our studio"}.`;

  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} — Premium Flowers`,
      description,
      images: product.main_image ? [{ url: product.main_image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — Premium Flowers`,
      description,
      images: product.main_image ? [product.main_image] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getSettingsWithDefaults(),
  ]);

  if (!product) {
    notFound();
  }

  const [images, related] = await Promise.all([
    getProductImages(product.id),
    getRelatedProducts(product),
  ]);

  const whatsappNumber = settings.whatsapp?.replace(/[^\d]/g, "");
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hi, I am interested in ${product.name}. Please share more details.`
      )}`
    : null;
  const phoneLink = buildPhoneLink(settings.phone);

  return (
    <>
      <section className="section-pad">
        <div className="container-site">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-primary"
          >
            <ArrowLeft size={15} />
            Back to Products
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <ProductImageGallery
              mainImage={product.main_image}
              additionalImages={images.map((image) => image.image_url)}
              productName={product.name}
            />

            <div>
              {product.categories && (
                <Link
                  href={`/products?category=${product.categories.slug}`}
                  className="badge badge-featured uppercase tracking-wide"
                >
                  {product.categories.name}
                </Link>
              )}
              <h1 className="mt-3 font-display text-3xl font-semibold text-ink md:text-[2.6rem] md:leading-tight">
                {product.name}
              </h1>

              {formatPrice(product.price) !== null && (
                <p className="mt-4 text-2xl font-bold text-primary">
                  {formatPrice(product.price)}
                </p>
              )}

              {product.description && (
                <div className="prose-soft mt-6 space-y-3">
                  {product.description.split("\n").map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>
              )}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-lg"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Enquire on WhatsApp
                  </a>
                )}
                {phoneLink && (
                  <a href={phoneLink} className="btn btn-outline btn-lg">
                    <Phone size={17} />
                    Call Us
                  </a>
                )}
              </div>

              <div className="mt-8 space-y-3 rounded-2xl border border-line bg-white p-5 shadow-soft">
                <p className="flex items-center gap-2.5 text-sm text-ink-soft">
                  <Sparkles size={15} className="shrink-0 text-primary" />
                  Handcrafted and made to order
                </p>
                {settings.address && (
                  <p className="flex items-center gap-2.5 text-sm text-ink-soft">
                    <MapPin size={15} className="shrink-0 text-primary" />
                    {settings.address}
                  </p>
                )}
                {settings.business_hours && (
                  <p className="pl-[23px] text-sm text-ink-soft">
                    {settings.business_hours}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-site">
            <SectionHeading
              eyebrow="You might also like"
              title="Related Arrangements"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  whatsappNumber={settings.whatsapp}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}