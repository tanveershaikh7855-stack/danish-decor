import type { Category, Product, GalleryItem } from "./types";

const CATS: Category[] = [
  {
    id: "c1",
    name: "Roses",
    slug: "roses",
    description: "Timeless roses for every occasion — romantic, elegant and always in style.",
    image_url: "https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=600&h=400&fit=crop",
    active: true,
    sort_order: 1,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "c2",
    name: "Bouquets",
    slug: "bouquets",
    description: "Hand-tied mixed bouquets bursting with colour and fragrance.",
    image_url: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=600&h=400&fit=crop",
    active: true,
    sort_order: 2,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "c3",
    name: "Wedding",
    slug: "wedding",
    description: "Stunning arrangements to make your special day unforgettable.",
    image_url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&h=400&fit=crop",
    active: true,
    sort_order: 3,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "c4",
    name: "Seasonal",
    slug: "seasonal",
    description: "Fresh seasonal blooms picked at their peak.",
    image_url: "https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=600&h=400&fit=crop",
    active: true,
    sort_order: 4,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "c5",
    name: "Plants",
    slug: "plants",
    description: "Living gifts that grow and thrive for years to come.",
    image_url: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=400&fit=crop",
    active: true,
    sort_order: 5,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
  },
];

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Classic Red Rose Bouquet",
    slug: "classic-red-rose-bouquet",
    description: "A dozen long-stemmed red roses wrapped in tissue and ribbon. The timeless way to say 'I love you'.",
    category_id: "c1",
    price: 45.00,
    main_image: "https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=600&h=750&fit=crop",
    featured: true,
    active: true,
    sort_order: 1,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c1", name: "Roses", slug: "roses" },
  },
  {
    id: "p2",
    name: "Spring Garden Bouquet",
    slug: "spring-garden-bouquet",
    description: "A cheerful mix of tulips, daffodils and hyacinths — like a walk through a spring garden.",
    category_id: "c2",
    price: 38.00,
    main_image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=600&h=750&fit=crop",
    featured: true,
    active: true,
    sort_order: 2,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c2", name: "Bouquets", slug: "bouquets" },
  },
  {
    id: "p3",
    name: "White Wedding Centerpiece",
    slug: "white-wedding-centerpiece",
    description: "Elegant white roses, peonies and eucalyptus arranged in a silver compote vase.",
    category_id: "c3",
    price: 85.00,
    main_image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&h=750&fit=crop",
    featured: true,
    active: true,
    sort_order: 3,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c3", name: "Wedding", slug: "wedding" },
  },
  {
    id: "p4",
    name: "Summer Sunshine Mix",
    slug: "summer-sunshine-mix",
    description: "Sunflowers, gerberas and yellow roses — a burst of summer happiness.",
    category_id: "c4",
    price: 35.00,
    main_image: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=600&h=750&fit=crop",
    featured: true,
    active: true,
    sort_order: 4,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c4", name: "Seasonal", slug: "seasonal" },
  },
  {
    id: "p5",
    name: "Orchid Elegance",
    slug: "orchid-elegance",
    description: "A stunning white phalaenopsis orchid in a glazed ceramic pot. Long-lasting and sophisticated.",
    category_id: "c5",
    price: 55.00,
    main_image: "https://images.unsplash.com/photo-1566907099110-e0e1c7f0d0e4?w=600&h=750&fit=crop",
    featured: false,
    active: true,
    sort_order: 5,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c5", name: "Plants", slug: "plants" },
  },
  {
    id: "p6",
    name: "Peony Bliss",
    slug: "peony-bliss",
    description: "Soft pink peonies tied with silk ribbon. Romantic, fragrant and utterly gorgeous.",
    category_id: "c2",
    price: 52.00,
    main_image: "https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=600&h=750&fit=crop",
    featured: true,
    active: true,
    sort_order: 6,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c2", name: "Bouquets", slug: "bouquets" },
  },
  {
    id: "p7",
    name: "Lavender Dreams",
    slug: "lavender-dreams",
    description: "A soothing mix of lavender, purple lisianthus and eucalyptus. Calming and beautiful.",
    category_id: "c4",
    price: 40.00,
    main_image: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=600&h=750&fit=crop",
    featured: false,
    active: true,
    sort_order: 7,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c4", name: "Seasonal", slug: "seasonal" },
  },
  {
    id: "p8",
    name: "Rose Gold Wedding Package",
    slug: "rose-gold-wedding-package",
    description: "A luxurious bridal bouquet in rose gold tones — garden roses, ranunculus and astilbe.",
    category_id: "c3",
    price: 120.00,
    main_image: "https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=600&h=750&fit=crop",
    featured: true,
    active: true,
    sort_order: 8,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c3", name: "Wedding", slug: "wedding" },
  },
  {
    id: "p9",
    name: "Pink Rose Charm",
    slug: "pink-rose-charm",
    description: "A delicate bunch of blush pink roses. Perfect for birthdays, thank-you gifts or just because.",
    category_id: "c1",
    price: 36.00,
    main_image: "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=600&h=750&fit=crop",
    featured: false,
    active: true,
    sort_order: 9,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c1", name: "Roses", slug: "roses" },
  },
  {
    id: "p10",
    name: "Tropical Paradise",
    slug: "tropical-paradise",
    description: "Bird of paradise, heliconia and anthurium — bring the tropics home.",
    category_id: "c2",
    price: 48.00,
    main_image: "https://images.unsplash.com/photo-1470058869958-2a77ade41c02?w=600&h=750&fit=crop",
    featured: false,
    active: true,
    sort_order: 10,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c2", name: "Bouquets", slug: "bouquets" },
  },
  {
    id: "p11",
    name: "ZZ Plant",
    slug: "zz-plant",
    description: "Modern, architectural and virtually indestructible. The perfect low-maintenance houseplant.",
    category_id: "c5",
    price: 30.00,
    main_image: "https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=600&h=750&fit=crop",
    featured: false,
    active: true,
    sort_order: 11,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c5", name: "Plants", slug: "plants" },
  },
  {
    id: "p12",
    name: "Autumn Harvest",
    slug: "autumn-harvest",
    description: "Warm-toned dahlias, chrysanthemums and hypericum berries — autumn in a vase.",
    category_id: "c4",
    price: 42.00,
    main_image: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=600&h=750&fit=crop",
    featured: false,
    active: true,
    sort_order: 12,
    created_at: "2025-01-01T00:00:00.000Z",
    updated_at: "2025-01-01T00:00:00.000Z",
    categories: { id: "c4", name: "Seasonal", slug: "seasonal" },
  },
];

const GALLERY: GalleryItem[] = [
  {
    id: "g1",
    image_url: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=800&h=600&fit=crop",
    title: "Spring bouquet arrangement",
    caption: null,
    tag: "bouquets",
    featured: true,
    active: true,
    sort_order: 1,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "g2",
    image_url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&h=600&fit=crop",
    title: "Wedding table centrepiece",
    caption: null,
    tag: "wedding",
    featured: true,
    active: true,
    sort_order: 2,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "g3",
    image_url: "https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=800&h=600&fit=crop",
    title: "Red rose collection",
    caption: null,
    tag: "roses",
    featured: false,
    active: true,
    sort_order: 3,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "g4",
    image_url: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=800&h=600&fit=crop",
    title: "Sunflower field display",
    caption: null,
    tag: "seasonal",
    featured: true,
    active: true,
    sort_order: 4,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "g5",
    image_url: "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=800&h=600&fit=crop",
    title: "Blush pink roses",
    caption: null,
    tag: "roses",
    featured: false,
    active: true,
    sort_order: 5,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "g6",
    image_url: "https://images.unsplash.com/photo-1470058869958-2a77ade41c02?w=800&h=600&fit=crop",
    title: "Tropical arrangement",
    caption: null,
    tag: "tropical",
    featured: false,
    active: true,
    sort_order: 6,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "g7",
    image_url: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=800&h=600&fit=crop",
    title: "Lavender field",
    caption: null,
    tag: "seasonal",
    featured: true,
    active: true,
    sort_order: 7,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "g8",
    image_url: "https://images.unsplash.com/photo-1566907099110-e0e1c7f0d0e4?w=800&h=600&fit=crop",
    title: "White orchid gift",
    caption: null,
    tag: "plants",
    featured: false,
    active: true,
    sort_order: 8,
    created_at: "2025-01-01T00:00:00.000Z",
  },
];

export function getSampleCategories(): Category[] {
  return CATS;
}

export function getSampleCategoryBySlug(slug: string): Category | null {
  return CATS.find((c) => c.slug === slug) ?? null;
}

export function getSampleProducts(options?: {
  category?: string;
  q?: string;
  limit?: number;
}): Product[] {
  let list = [...PRODUCTS];
  if (options?.category) {
    const cat = CATS.find((c) => c.slug === options.category);
    if (cat) list = list.filter((p) => p.category_id === cat.id);
  }
  if (options?.q) {
    const q = options.q.toLowerCase();
    list = list.filter((p) => p.name.toLowerCase().includes(q));
  }
  if (options?.limit) list = list.slice(0, options.limit);
  return list;
}

export function getSampleFeaturedProducts(limit = 8): Product[] {
  return PRODUCTS.filter((p) => p.featured).slice(0, limit);
}

export function getSampleProductBySlug(slug: string): Product | null {
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export function getSampleRelatedProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter(
    (p) => p.id !== product.id && p.category_id === product.category_id
  ).slice(0, limit);
}

export function getSampleGallery(): GalleryItem[] {
  return GALLERY;
}

export function getSampleAllProducts(): Product[] {
  return PRODUCTS;
}

export function getSampleAllCategories(): Category[] {
  return CATS;
}

export function getSampleAllGallery(): GalleryItem[] {
  return GALLERY;
}
