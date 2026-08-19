-- ============================================================
-- Danish Flower - Services & Offers migration
-- Run this in: Supabase Dashboard > SQL Editor > New query
-- Safe to run multiple times.
-- ============================================================

-- ------------------------------------------------------------
-- Tables
-- ------------------------------------------------------------

create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  slug        text not null unique,
  description text,
  icon        text,
  image_url   text,
  price_note  text,
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.offers (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  slug        text not null unique,
  description text,
  image_url   text,
  discount    text,
  cta_text    text,
  cta_link    text,
  starts_at   timestamptz,
  ends_at     timestamptz,
  active      boolean not null default true,
  featured    boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Extend site_settings with section titles for services / offers
-- (only adds columns if they don't already exist)
-- ------------------------------------------------------------

alter table public.site_settings
  add column if not exists services_title text not null default 'Our Services',
  add column if not exists offers_title   text not null default 'Special Offers';

-- ------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------

create index if not exists services_active_idx on public.services (active);
create index if not exists services_sort_idx   on public.services (sort_order);
create index if not exists offers_active_idx   on public.offers (active);
create index if not exists offers_featured_idx on public.offers (featured) where featured = true;
create index if not exists offers_sort_idx     on public.offers (sort_order);
create index if not exists offers_ends_at_idx  on public.offers (ends_at);

-- ------------------------------------------------------------
-- updated_at triggers
-- ------------------------------------------------------------

drop trigger if exists services_updated_at on public.services;
create trigger services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

drop trigger if exists offers_updated_at on public.offers;
create trigger offers_updated_at
  before update on public.offers
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------

alter table public.services enable row level security;
alter table public.offers   enable row level security;

drop policy if exists "public_services_select" on public.services;
create policy "public_services_select"
  on public.services for select to anon, authenticated
  using (active = true);

drop policy if exists "admin_services_all" on public.services;
create policy "admin_services_all"
  on public.services for all to authenticated
  using (true) with check (true);

drop policy if exists "public_offers_select" on public.offers;
create policy "public_offers_select"
  on public.offers for select to anon, authenticated
  using (
    active = true
    and (starts_at is null or starts_at <= now())
    and (ends_at   is null or ends_at   >= now())
  );

drop policy if exists "admin_offers_all" on public.offers;
create policy "admin_offers_all"
  on public.offers for all to authenticated
  using (true) with check (true);

-- ------------------------------------------------------------
-- Storage buckets (services / offers)
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('services', 'services', true, 10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml']),
  ('offers',   'offers',   true, 10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml'])
on conflict (id) do nothing;

-- Broaden the existing storage policies so the two new buckets are covered.
drop policy if exists "public_storage_read"    on storage.objects;
drop policy if exists "admin_storage_insert"   on storage.objects;
drop policy if exists "admin_storage_update"   on storage.objects;
drop policy if exists "admin_storage_delete"   on storage.objects;

create policy "public_storage_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id in ('products','categories','gallery','branding','services','offers'));

create policy "admin_storage_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('products','categories','gallery','branding','services','offers'));

create policy "admin_storage_update"
  on storage.objects for update to authenticated
  using (bucket_id in ('products','categories','gallery','branding','services','offers'))
  with check (bucket_id in ('products','categories','gallery','branding','services','offers'));

create policy "admin_storage_delete"
  on storage.objects for delete to authenticated
  using (bucket_id in ('products','categories','gallery','branding','services','offers'));

-- ------------------------------------------------------------
-- Realtime
-- ------------------------------------------------------------

do $$
begin
  begin
    alter publication supabase_realtime add table public.services;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.offers;
  exception when duplicate_object then null;
  end;
end
$$;
