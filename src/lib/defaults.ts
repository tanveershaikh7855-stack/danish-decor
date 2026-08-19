export const DEFAULT_SETTINGS = {
  business_name: "Danish Flower",
  logo_url: null,
  phone: null,
  whatsapp: null,
  instagram: null,
  google_maps: null,
  address: null,
  email: null,
  business_hours: null,
  hero_title: "Fresh Flowers, Thoughtfully Arranged",
  hero_subtitle:
    "Premium bouquets and floral arrangements crafted with care for every special moment — weddings, gifts, occasions and everyday blooms.",
  about_text: null,
  cta_text: "Browse Products",
  cta_link: "/products",
  featured_title: "Featured Products",
  contact_title: "Get in Touch",
  services_title: "Our Services",
  offers_title: "Special Offers",
  footer_text: "Delivering fresh flowers and premium arrangements with love.",
  primary_color: "#c2255c",
  accent_color: "#f0a500",
} as const;

export const PUBLIC_NAV = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Services", href: "/services" },
  { label: "Offers", href: "/offers" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
] as const;