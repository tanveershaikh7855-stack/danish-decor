import Link from "next/link";
import { ArrowRight, Flower2 } from "lucide-react";
import SiteImage from "@/components/site/SiteImage";
import type { Category } from "@/lib/types";

export default function CategoryCard({
  category,
  productCount,
}: {
  category: Category;
  productCount?: number;
}) {
  return (
    <Link
      href={`/products?category=${category.slug}`}
      className="card card-hover group relative flex flex-col overflow-hidden !rounded-3xl"
    >
      <div className="relative overflow-hidden bg-cream-dark">
        {category.image_url ? (
          <SiteImage
            src={category.image_url}
            alt={category.name}
            fill
            className="aspect-[4/3] w-full"
            imgClassName="transition-transform duration-500 group-hover:scale-[1.05]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-primary-soft text-primary">
            <Flower2 size={44} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-80" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className="font-display text-xl font-semibold text-white">
            {category.name}
          </h3>
          {typeof productCount === "number" && (
            <p className="mt-0.5 text-xs font-medium text-white/80">
              {productCount} {productCount === 1 ? "product" : "products"}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {category.description && (
          <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-ink-soft">
            {category.description}
          </p>
        )}
        <span className="btn btn-soft btn-sm mt-4 !w-fit">
          View Products
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}