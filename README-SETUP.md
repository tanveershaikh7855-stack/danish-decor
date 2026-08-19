# Danish Flower — Setup Guide

Premium product showcase website + realtime admin dashboard (Next.js 16 + Supabase).

## 1. One-time Supabase setup

1. Create a project at https://supabase.com (free tier is fine).
2. Open **SQL Editor → New query**, paste the entire contents of `supabase/schema.sql`, and run it.
   This creates all tables, indexes, Row Level Security policies, storage buckets, realtime publication, and the default site settings row.
3. (Optional) In **Storage**, confirm the buckets exist: `products`, `categories`, `gallery`, `branding` (all created by the script). Images are never stored in the database.

## 2. Environment variables

Copy `.env.example` to `.env.local` (already created for you) and fill in:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API → anon public key |
| `NEXT_PUBLIC_SITE_URL` | Your public domain (or `http://localhost:3000` locally) |

Never add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` for the app — it is only used by the one-time admin script below.

## 3. Admin user

**Easiest:** Supabase Dashboard → Authentication → Users → **Add user** (email + password, auto-confirm enabled).

**Or via script** (uses the service role key, one-time only):

```bash
node scripts/create-admin.mjs admin@example.com "your-strong-password"
```

Then sign in at `/admin/login`. Any authenticated user is an admin (RLS grants full content management to `authenticated`); for a single-client website, keep only one user.

## 4. Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## 5. Build / production

```bash
npm run build
npm start
```

Deploy anywhere Next.js runs (Vercel, Netlify, Fly.io, a VPS). Add the same env vars to the hosting platform.

## 6. What the admin can do

- **Products** — add/edit/delete, upload main + multiple images, reorder images, featured/active flags, display order, optional price, category, auto-slug.
- **Categories** — add/edit/delete, image, active flag, display order.
- **Gallery** — upload images with title/caption/tag, featured flag, active flag, reorder up/down, delete.
- **Website Settings** — business name, logo, phone, WhatsApp, Instagram, Google Maps link, address, email, business hours, hero title/subtitle, CTA text/link, about text, section titles, footer text, primary & accent colors.
- All changes are saved to Supabase and appear on the public website **immediately** (realtime subscription + live refresh). No code changes, no redeploys.

## 7. Security notes

- Public users (anon) can only **read active** products/categories/gallery and the single settings row.
- Only authenticated users can create/update/delete rows and upload/delete storage objects (RLS + storage policies).
- The anon key ships in the browser (by design — it is a public key); the service role key is never used by the app.
- `/admin` is protected by an optimistic proxy (`src/proxy.ts`) plus a real session check in `src/app/admin/layout.tsx`.

## 8. Troubleshooting

- **"Supabase is not configured"** — `.env.local` is missing the two keys; restart `npm run dev` after editing.
- **Login fails** — user created with email confirm off in “Add user”? Re-add via the script or confirm the user in Authentication → Users.
- **Upload fails** — schema not run yet, or the browser blocked the file type. Image types allowed: PNG, JPG, WEBP, GIF, AVIF, SVG (10 MB max).
- **Public site not updating** — the realtime refresh needs the publication created in `schema.sql` (Table Editor → Realtime, or the SQL above); a manual page reload always works regardless.