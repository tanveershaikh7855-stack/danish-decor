-- ============================================================
-- Danish Flower - Supabase schema
-- Run this in: Supabase Dashboard > SQL Editor > New query
-- ============================================================

-- ------------------------------------------------------------
-- Tables
-- ------------------------------------------------------------

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  image_url   text,
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  category_id uuid references public.categories (id) on delete set null,
  price       numeric(12, 2),
  main_image  text,
  featured    boolean not null default false,
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  image_url  text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id         uuid primary key default gen_random_uuid(),
  image_url  text not null,
  title      text,
  caption    text,
  tag        text,
  featured   boolean not null default false,
  active     boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id             integer primary key check (id = 1),
  business_name  text not null default 'Danish Flower',
  logo_url       text,
  phone          text,
  whatsapp       text,
  instagram      text,
  google_maps    text,
  address        text,
  email          text,
  business_hours text,
  hero_title     text not null default 'Fresh Flowers, Thoughtfully Arranged',
  hero_subtitle  text not null default 'Premium bouquets and floral arrangements crafted with care for every special moment.',
  about_text     text,
  cta_text       text not null default 'Browse Products',
  cta_link       text not null default '/products',
  featured_title text not null default 'Featured Products',
  contact_title  text not null default 'Get in Touch',
  services_title text not null default 'Our Services',
  offers_title   text not null default 'Special Offers',
  footer_text    text not null default 'Delivering fresh flowers and premium arrangements with love.',
  primary_color  text not null default '#c2255c',
  accent_color   text not null default '#f0a500',
  updated_at     timestamptz not null default now()
);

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
-- Indexes
-- ------------------------------------------------------------

create index if not exists products_category_idx   on public.products (category_id);
create index if not exists products_active_idx     on public.products (active);
create index if not exists products_featured_idx   on public.products (featured) where featured = true;
create index if not exists products_sort_idx       on public.products (sort_order);
create index if not exists categories_active_idx   on public.categories (active);
create index if not exists categories_sort_idx     on public.categories (sort_order);
create index if not exists product_images_prod_idx on public.product_images (product_id);
create index if not exists product_images_sort_idx on public.product_images (sort_order);
create index if not exists gallery_active_idx      on public.gallery (active);
create index if not exists gallery_sort_idx        on public.gallery (sort_order);
create index if not exists services_active_idx     on public.services (active);
create index if not exists services_sort_idx       on public.services (sort_order);
create index if not exists offers_active_idx       on public.offers (active);
create index if not exists offers_featured_idx     on public.offers (featured) where featured = true;
create index if not exists offers_sort_idx         on public.offers (sort_order);
create index if not exists offers_ends_at_idx      on public.offers (ends_at);

-- ------------------------------------------------------------
-- updated_at trigger
-- ------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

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

alter table public.categories    enable row level security;
alter table public.products      enable row level security;
alter table public.product_images enable row level security;
alter table public.gallery       enable row level security;
alter table public.site_settings enable row level security;
alter table public.services      enable row level security;
alter table public.offers        enable row level security;

-- Public (anon): read active records only.
-- Authenticated (admin): full access.

create policy "public_categories_select"
  on public.categories for select to anon, authenticated
  using (active = true);

create policy "admin_categories_all"
  on public.categories for all to authenticated
  using (true) with check (true);

create policy "public_products_select"
  on public.products for select to anon, authenticated
  using (active = true);

create policy "admin_products_all"
  on public.products for all to authenticated
  using (true) with check (true);

create policy "public_product_images_select"
  on public.product_images for select to anon, authenticated
  using (exists (
    select 1 from public.products p
    where p.id = product_id and p.active = true
  ));

create policy "admin_product_images_all"
  on public.product_images for all to authenticated
  using (true) with check (true);

create policy "public_gallery_select"
  on public.gallery for select to anon, authenticated
  using (active = true);

create policy "admin_gallery_all"
  on public.gallery for all to authenticated
  using (true) with check (true);

-- site_settings is a single public row; only admins can change it.
create policy "public_site_settings_select"
  on public.site_settings for select to anon, authenticated
  using (true);

create policy "admin_site_settings_all"
  on public.site_settings for all to authenticated
  using (true) with check (true);

create policy "public_services_select"
  on public.services for select to anon, authenticated
  using (active = true);

create policy "admin_services_all"
  on public.services for all to authenticated
  using (true) with check (true);

create policy "public_offers_select"
  on public.offers for select to anon, authenticated
  using (
    active = true
    and (starts_at is null or starts_at <= now())
    and (ends_at   is null or ends_at   >= now())
  );

create policy "admin_offers_all"
  on public.offers for all to authenticated
  using (true) with check (true);

-- ------------------------------------------------------------
-- Storage buckets
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products',   'products',   true, 10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif']),
  ('categories', 'categories', true, 10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif']),
  ('gallery',    'gallery',    true, 10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif']),
  ('branding',   'branding',   true, 2097152,  array['image/png','image/jpeg','image/webp','image/svg+xml','image/gif','image/avif']),
  ('services',   'services',   true, 10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml']),
  ('offers',     'offers',     true, 10485760, array['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml'])
on conflict (id) do nothing;

-- Public can read images in the public buckets; admins can upload / replace / delete.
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
  begin alter publication supabase_realtime add table public.products;      exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.categories;    exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.gallery;       exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.site_settings; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.services;      exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.offers;        exception when duplicate_object then null; end;
end
$$;

-- ------------------------------------------------------------
-- Seed: default site settings row (id = 1)
-- ------------------------------------------------------------

insert into public.site_settings (
  id, business_name, hero_title, hero_subtitle, about_text,
  cta_text, cta_link, featured_title, contact_title, services_title, offers_title, footer_text,
  primary_color, accent_color
)
values (
  1,
  'Danish Flower',
  'Fresh Flowers, Thoughtfully Arranged',
  'Premium bouquets and floral arrangements crafted with care for every special moment — weddings, gifts, occasions and everyday blooms.',
  'Danish Flower is a family-run flower studio specialising in hand-crafted bouquets, premium arrangements and fresh seasonal blooms. Every stem is selected with care and every arrangement is made to order, so your flowers arrive fresh, beautiful and full of meaning.',
  'Browse Products',
  '/products',
  'Featured Products',
  'Get in Touch',
  'Our Services',
  'Special Offers',
  'Delivering fresh flowers and premium arrangements with love.',
  '#c2255c',
  '#f0a500'
)
on conflict (id) do nothing;