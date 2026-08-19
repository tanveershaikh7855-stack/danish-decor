#!/usr/bin/env node
/**
 * One-time helper to create the admin user for the dashboard.
 *
 * Prerequisites:
 *   1. Run supabase/schema.sql in the Supabase SQL Editor.
 *   2. Set env vars: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *      (can be in a local .env file in this directory or via your shell).
 *
 * Usage:
 *   node scripts/create-admin.mjs admin@example.com "a-strong-password"
 *
 * The service role key is only read here — it is never used by the app.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = resolve(fileURLToPath(import.meta.url), "..");

function loadEnv(file) {
  const path = resolve(__dirname, "..", file);
  if (!existsSync(path)) return {};
  const result = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !line.trim().startsWith("#")) {
      result[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
  return result;
}

const env = {
  ...loadEnv(".env.local"),
  ...loadEnv(".env"),
  ...process.env,
};

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRole = env.SUPABASE_SERVICE_ROLE_KEY;

const [, , email, password] = process.argv;

if (!url || !serviceRole) {
  console.error(
    "Missing env: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"
  );
  process.exit(1);
}
if (!email || !password) {
  console.error("Usage: node scripts/create-admin.mjs <email> <password>");
  process.exit(1);
}

const supabase = createClient(url, serviceRole, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (error) {
  console.error(`Could not create user: ${error.message}`);
  process.exit(1);
}

console.log(`Admin user created: ${data.user.email} (${data.user.id})`);
console.log("You can now sign in at /admin/login");