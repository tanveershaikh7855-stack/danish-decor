import { AlertTriangle } from "lucide-react";

export default function SetupNotice() {
  return (
    <div className="rounded-2xl border border-warning/30 bg-warning/10 p-5 text-sm leading-relaxed text-warning">
      <p className="flex items-center gap-2 font-semibold">
        <AlertTriangle size={16} />
        Supabase is not configured yet
      </p>
      <p className="mt-2">
        Add <code className="rounded bg-white/70 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
        and{" "}
        <code className="rounded bg-white/70 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
        to <code className="rounded bg-white/70 px-1.5 py-0.5">.env.local</code>, run{" "}
        <code className="rounded bg-white/70 px-1.5 py-0.5">supabase/schema.sql</code> in the
        Supabase SQL Editor, then restart the app. See{" "}
        <code className="rounded bg-white/70 px-1.5 py-0.5">README-SETUP.md</code> for details.
      </p>
    </div>
  );
}