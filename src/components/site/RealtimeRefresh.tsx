"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";

const TABLES = [
  "products",
  "categories",
  "gallery",
  "site_settings",
  "services",
  "offers",
] as const;

/**
 * Subscribes to Supabase realtime changes for the public content tables
 * and refreshes the current route so the public site always reflects the
 * admin's latest changes without a manual reload.
 */
export default function RealtimeRefresh() {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();

    const channels = TABLES.map((table) =>
      supabase
        .channel(`public-${table}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table },
          () => {
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => router.refresh(), 350);
          }
        )
        .subscribe()
    );

    return () => {
      if (timer.current) clearTimeout(timer.current);
      channels.forEach((channel) => supabase.removeChannel(channel));
    };
  }, [router]);

  return null;
}