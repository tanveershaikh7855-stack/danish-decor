import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import type { SiteSettings } from "@/lib/types";

export const getSettings = cache(async (): Promise<SiteSettings | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error("Failed to load site settings:", error.message);
    return null;
  }

  return data as SiteSettings | null;
});

export const getSettingsWithDefaults = cache(
  async (): Promise<SiteSettings> => {
    const settings = await getSettings();
    if (!settings) {
      return { id: 1, updated_at: new Date(0).toISOString(), ...DEFAULT_SETTINGS } as SiteSettings;
    }
    return { ...DEFAULT_SETTINGS, ...settings } as SiteSettings;
  }
);