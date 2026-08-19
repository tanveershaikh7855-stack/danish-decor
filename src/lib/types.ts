export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  price: number | null;
  main_image: string | null;
  featured: boolean;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, "id" | "name" | "slug"> | null;
};

export type ProductImage = {
  id: string;
  product_id: string;
  image_url: string;
  sort_order: number;
  created_at: string;
};

export type GalleryItem = {
  id: string;
  image_url: string;
  title: string | null;
  caption: string | null;
  tag: string | null;
  featured: boolean;
  active: boolean;
  sort_order: number;
  created_at: string;
};

export type SiteSettings = {
  id: number;
  business_name: string;
  logo_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  google_maps: string | null;
  address: string | null;
  email: string | null;
  business_hours: string | null;
  hero_title: string;
  hero_subtitle: string;
  about_text: string | null;
  cta_text: string;
  cta_link: string;
  featured_title: string;
  contact_title: string;
  services_title: string;
  offers_title: string;
  footer_text: string;
  primary_color: string;
  accent_color: string;
  updated_at: string;
};

export type Service = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  price_note: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Offer = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  discount: string | null;
  cta_text: string | null;
  cta_link: string | null;
  starts_at: string | null;
  ends_at: string | null;
  active: boolean;
  featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ImageUploadSource =
  | "products"
  | "categories"
  | "gallery"
  | "branding"
  | "services"
  | "offers";