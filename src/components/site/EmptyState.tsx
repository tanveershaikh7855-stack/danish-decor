import Link from "next/link";
import { Flower2 } from "lucide-react";
import type { ReactNode } from "react";

export default function EmptyState({
  title,
  message,
  action,
  icon,
}: {
  title: string;
  message?: string;
  action?: { label: string; href: string };
  icon?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
        {icon ?? <Flower2 size={26} />}
      </div>
      <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
      {message && (
        <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
          {message}
        </p>
      )}
      {action && (
        <Link href={action.href} className="btn btn-primary btn-md mt-2">
          {action.label}
        </Link>
      )}
    </div>
  );
}