import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SiteImage from "@/components/site/SiteImage";
import { formatPrice, truncate } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";

export default function ProductCard({
  product,
  whatsappNumber,
}: {
  product: Product;
  whatsappNumber: string | null;
}) {
  const category = product.categories;

  return (
    <div className="card card-hover group relative flex flex-col overflow-hidden !rounded-3xl">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden bg-cream-dark"
        aria-label={product.name}
      >
        <SiteImage
          src={product.main_image}
          alt={product.name}
          fill
          className="aspect-[4/5] w-full"
          imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {product.featured && (
          <span className="badge badge-featured absolute left-3 top-3 bg-white/85 shadow-soft backdrop-blur">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {category && (
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-primary/90">
            {category.name}
          </p>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="font-display text-lg font-semibold leading-snug text-ink transition-colors hover:text-primary"
        >
          {product.name}
        </Link>
        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
            {truncate(product.description, 100)}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/60 pt-4">
          <span className="font-display text-base font-semibold text-ink">
            {formatPrice(product.price) !== null ? (
              <>
                <span className="text-primary">₹</span>
                {formatPrice(product.price)}
              </>
            ) : (
              <span className="text-sm font-medium text-ink-soft">
                Price on request
              </span>
            )}
          </span>
          <Link
            href={`/products/${product.slug}`}
            className="btn btn-soft btn-sm"
          >
            View
            <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
      <div className="px-5 pb-5">
        <EnquireButton product={product} whatsappNumber={whatsappNumber} />
      </div>
    </div>
  );
}

function EnquireButton({
  product,
  whatsappNumber,
}: {
  product: Product;
  whatsappNumber: string | null;
}) {
  const number = whatsappNumber?.replace(/[^\d]/g, "");
  if (!number) return null;
  const href = `https://wa.me/${number}?text=${encodeURIComponent(
    `Hi, I am interested in ${product.name}. Please share more details.`
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="btn w-full border border-line bg-cream/60 text-ink transition-colors hover:border-[#25d366]/40 hover:bg-[#25d366]/10"
    >
      <WhatsAppIcon className="h-4 w-4 text-[#25d366]" />
      Enquire on WhatsApp
    </a>
  );
}