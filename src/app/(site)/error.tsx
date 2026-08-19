"use client";

import { useEffect } from "react";
import { Flower2 } from "lucide-react";

export default function SiteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-site flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-danger/10 text-danger">
        <Flower2 size={30} />
      </span>
      <h1 className="font-display text-3xl font-semibold text-ink md:text-4xl">
        Something went wrong
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
        We couldn&apos;t load this page. This is usually temporary — please try
        again.
      </p>
      <button type="button" onClick={retry} className="btn btn-primary btn-md mt-8">
        Try Again
      </button>
    </section>
  );
}