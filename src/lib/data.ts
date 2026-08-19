import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { Category, GalleryItem, Offer, Product, ProductImage, Service } from "@/lib/types";
import {
  getSampleCategories,
  getSampleCategoryBySlug,
  getSampleProducts,
  getSampleFeaturedProducts,
  getSampleProductBySlug,
  getSampleRelatedProducts,
  getSampleGallery,
  getSampleAllProducts,
  getSampleAllCategories,
  getSampleAllGallery,
} from "@/lib/sample-data";

type Supabase = Awaited<ReturnType<typeof createClient>>;

const PRODUCT_SELECT = "*, categories(id, name, slug)";

async function getDb(): Promise<Supabase | null> {
  if (!isSupabaseConfigured()) return null;
  return createClient();
}

// ---------------------------------------------------------------
// Public (actively filtered automatically by RLS)
// ---------------------------------------------------------------

export const getCategories = cache(async (): Promise<Category[]> => {
  const supabase = await getDb();
  if (!supabase) return getSampleCategories();

  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  return (data as Category[]) ?? [];
});

export const getCategoryBySlug = cache(
  async (slug: string): Promise<Category | null> => {
    const supabase = await getDb();
    if (!supabase) return getSampleCategoryBySlug(slug);

    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("slug", slug)
      .eq("active", true)
      .maybeSingle();

    return (data as Category | null) ?? null;
  }
);

export const getProducts = cache(
  async (options?: {
    category?: string;
    q?: string;
    limit?: number;
  }): Promise<Product[]> => {
    const supabase = await getDb();
    if (!supabase) return getSampleProducts(options);

    let query = supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (options?.category) {
      const category = await getCategoryBySlug(options.category);
      if (category) {
        query = query.eq("category_id", category.id);
      }
    }

    if (options?.q) {
      query = query.ilike("name", `%${options.q}%`);
    }

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data } = await query;
    return (data as Product[]) ?? [];
  }
);

export const getFeaturedProducts = cache(
  async (limit = 8): Promise<Product[]> => {
    const supabase = await getDb();
    if (!supabase) return getSampleFeaturedProducts(limit);

    const { data } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("featured", true)
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(limit);

    return (data as Product[]) ?? [];
  }
);

export const getProductBySlug = cache(
  async (slug: string): Promise<Product | null> => {
    const supabase = await getDb();
    if (!supabase) return getSampleProductBySlug(slug);

    const { data } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", slug)
      .eq("active", true)
      .maybeSingle();

    return (data as Product | null) ?? null;
  }
);

export const getProductImages = cache(
  async (productId: string): Promise<ProductImage[]> => {
    const supabase = await getDb();
    if (!supabase) return [];

    const { data } = await supabase
      .from("product_images")
      .select("*")
      .eq("product_id", productId)
      .order("sort_order", { ascending: true });

    return (data as ProductImage[]) ?? [];
  }
);

export const getGallery = cache(async (): Promise<GalleryItem[]> => {
  const supabase = await getDb();
  if (!supabase) return getSampleGallery();

  const { data } = await supabase
    .from("gallery")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data as GalleryItem[]) ?? [];
});

export const getRelatedProducts = cache(
  async (product: Product, limit = 4): Promise<Product[]> => {
    const supabase = await getDb();
    if (!supabase) return getSampleRelatedProducts(product, limit);

    const query = supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("active", true)
      .neq("id", product.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (product.category_id) {
      const { data } = await query.eq("category_id", product.category_id);
      if (data && (data as Product[]).length > 0) {
        return data as Product[];
      }
    }

    const { data } = await query;
    return (data as Product[]) ?? [];
  }
);

// ---------------------------------------------------------------
// All records (used within the protected /admin area).
// These also apply the same public policies, so only fetch records
// that were explicitly requested by the admin UI.
// ---------------------------------------------------------------

export const getAllProducts = cache(async (): Promise<Product[]> => {
  const supabase = await getDb();
  if (!supabase) return getSampleAllProducts();

  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data as Product[]) ?? [];
});

export const getAllProductById = cache(
  async (id: string): Promise<Product | null> => {
    const supabase = await getDb();
    if (!supabase) return null;

    const { data } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("id", id)
      .maybeSingle();

    return (data as Product | null) ?? null;
  }
);

export const getAllCategories = cache(async (): Promise<Category[]> => {
  const supabase = await getDb();
  if (!supabase) return getSampleAllCategories();

  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  return (data as Category[]) ?? [];
});

export const getAllGallery = cache(async (): Promise<GalleryItem[]> => {
  const supabase = await getDb();
  if (!supabase) return getSampleAllGallery();

  const { data } = await supabase
    .from("gallery")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data as GalleryItem[]) ?? [];
});

// ---------------------------------------------------------------
// Services
// ---------------------------------------------------------------

export const getServices = cache(async (): Promise<Service[]> => {
  const supabase = await getDb();
  if (!supabase) return [];

  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data as Service[]) ?? [];
});

export const getAllServices = cache(async (): Promise<Service[]> => {
  const supabase = await getDb();
  if (!supabase) return [];

  const { data } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data as Service[]) ?? [];
});

// ---------------------------------------------------------------
// Offers
// ---------------------------------------------------------------

export const getOffers = cache(async (): Promise<Offer[]> => {
  const supabase = await getDb();
  if (!supabase) return [];

  const nowIso = new Date().toISOString();
  const { data } = await supabase
    .from("offers")
    .select("*")
    .eq("active", true)
    .or(`starts_at.is.null,starts_at.lte.${nowIso}`)
    .or(`ends_at.is.null,ends_at.gte.${nowIso}`)
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data as Offer[]) ?? [];
});

export const getAllOffers = cache(async (): Promise<Offer[]> => {
  const supabase = await getDb();
  if (!supabase) return [];

  const { data } = await supabase
    .from("offers")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data as Offer[]) ?? [];
});

export const getDashboardCounts = cache(
  async (): Promise<{
    products: number;
    categories: number;
    gallery: number;
    featured: number;
    totalGallery: number;
    services: number;
    offers: number;
    activeOffers: number;
  }> => {
    const supabase = await getDb();
    const empty = {
      products: 0,
      categories: 0,
      gallery: 0,
      featured: 0,
      totalGallery: 0,
      services: 0,
      offers: 0,
      activeOffers: 0,
    };
    if (!supabase) return empty;

    const [
      products,
      categories,
      gallery,
      featured,
      galleryAll,
      services,
      offers,
      activeOffers,
    ] = await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase.from("gallery").select("*", { count: "exact", head: true }),
      supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("featured", true),
      supabase
        .from("gallery")
        .select("*", { count: "exact", head: true })
        .eq("active", true),
      supabase.from("services").select("*", { count: "exact", head: true }),
      supabase.from("offers").select("*", { count: "exact", head: true }),
      supabase
        .from("offers")
        .select("*", { count: "exact", head: true })
        .eq("active", true),
    ]);

    return {
      products: products.count ?? 0,
      categories: categories.count ?? 0,
      gallery: gallery.count ?? 0,
      featured: featured.count ?? 0,
      totalGallery: galleryAll.count ?? 0,
      services: services.count ?? 0,
      offers: offers.count ?? 0,
      activeOffers: activeOffers.count ?? 0,
    };
  }
);

export const getRecentProducts = cache(
  async (limit = 5): Promise<Product[]> => {
    const supabase = await getDb();
    if (!supabase) return getSampleProducts({ limit });

    const { data } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .order("created_at", { ascending: false })
      .limit(limit);

    return (data as Product[]) ?? [];
  }
);
