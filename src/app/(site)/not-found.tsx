import Link from "next/link";
import { Flower2 } from "lucide-react";

export default function NotFound() {
  return (
    <section className="container-site flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Flower2 size={30} />
      </span>
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">
        404
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-ink md:text-4xl">
        This page has wilted away
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
        The page you are looking for does not exist or the product may no
        longer be available.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary btn-md">
          Back to Home
        </Link>
        <Link href="/products" className="btn btn-outline btn-md">
          Browse Products
        </Link>
      </div>
    </section>
  );
}