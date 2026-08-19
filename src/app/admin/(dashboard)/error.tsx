"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function AdminError({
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
    <div className="card mx-auto max-w-lg p-10 text-center">
      <h2 className="font-display text-xl font-semibold text-ink">
        Something went wrong
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        We could not load this admin page. This is usually temporary — please
        try again.
      </p>
      <button
        type="button"
        onClick={retry}
        className="btn btn-primary btn-md mt-6"
      >
        <Loader2 size={15} />
        Try Again
      </button>
    </div>
  );
}