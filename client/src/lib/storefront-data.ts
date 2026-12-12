import type { ProductSummary } from '@/types/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function serverApiGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export const FALLBACK_CATEGORIES = [
  { id: 'c1', name: 'Men', slug: 'men', imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop', _count: { products: 12 } },
  { id: 'c2', name: 'Women', slug: 'women', imageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format&fit=crop', _count: { products: 14 } },
  { id: 'c3', name: 'Ethnic & Festive', slug: 'ethnic-festive', imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&auto=format&fit=crop', _count: { products: 6 } },
  { id: 'c4', name: 'Outerwear', slug: 'outerwear', imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop', _count: { products: 5 } },
  { id: 'c5', name: 'Footwear', slug: 'footwear', imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&auto=format&fit=crop', _count: { products: 4 } },
  { id: 'c6', name: 'Accessories', slug: 'accessories', imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop', _count: { products: 5 } },
];

export const FALLBACK_VENDORS = [
  { id: 'v1', storeName: 'Serein Studio', slug: 'serein-studio', city: 'Dhaka', niche: 'Minimalist Tailoring & Linen', ratingAvg: '4.9', logoUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&auto=format&fit=crop', bannerUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop', _count: { products: 12, followers: 480 } },
  { id: 'v2', storeName: 'Noor & Loom', slug: 'noor-and-loom', city: 'Chattogram', niche: 'Contemporary Ethnic & Handloom', ratingAvg: '4.8', logoUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&auto=format&fit=crop', bannerUrl: 'https://images.unsplash.com/photo-1483985988635-f6777144b041?w=1200&auto=format&fit=crop', _count: { products: 10, followers: 390 } },
  { id: 'v3', storeName: 'Monolith Wear', slug: 'monolith-wear', city: 'Dhaka', niche: 'Outerwear, Knitwear & Footwear', ratingAvg: '4.7', logoUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&auto=format&fit=crop', bannerUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&auto=format&fit=crop', _count: { products: 10, followers: 310 } },
];

export const FALLBACK_PRODUCTS: ProductSummary[] = [
  {
    id: 'p1',
    title: 'Raw Linen Relaxed Shirt',
    slug: 'raw-linen-relaxed-shirt',
    basePrice: '3200',
    gender: 'Men',
    fabricSpec: '100% Organic Linen',
    fitType: 'relaxed',
    ratingAvg: '4.9',
    reviewCount: 14,
    isFeatured: true,
    vendor: { id: 'v1', storeName: 'Serein Studio', slug: 'serein-studio', ratingAvg: '4.9' },
    category: { id: 'c1', name: 'Shirts', slug: 'shirts' },
    images: [
      { id: 'i1', colorName: 'Alabaster', url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&auto=format&fit=crop', sortOrder: 0 },
      { id: 'i2', colorName: 'Obsidian', url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900&auto=format&fit=crop', sortOrder: 1 },
    ],
    variants: [
      { id: 'pv1', sku: 'LINEN-ALA-S', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'S', price: '3200', salePrice: '2650', stockQty: 8, reservedQty: 0 },
      { id: 'pv2', sku: 'LINEN-ALA-M', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'M', price: '3200', salePrice: '2650', stockQty: 2, reservedQty: 0 },
      { id: 'pv3', sku: 'LINEN-ALA-L', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'L', price: '3200', salePrice: '2650', stockQty: 6, reservedQty: 0 },
      { id: 'pv4', sku: 'LINEN-OBS-M', colorName: 'Obsidian', colorHex: '#18181B', sizeLabel: 'M', price: '3200', salePrice: '2650', stockQty: 9, reservedQty: 0 },
    ],
  },
  {
    id: 'p2',
    title: 'Double-Breasted Sand Blazer',
    slug: 'double-breasted-sand-blazer',
    basePrice: '7900',
    gender: 'Women',
    fabricSpec: '65% Linen, 35% Cotton',
    fitType: 'relaxed',
    ratingAvg: '4.8',
    reviewCount: 9,
    isFeatured: true,
    vendor: { id: 'v1', storeName: 'Serein Studio', slug: 'serein-studio', ratingAvg: '4.9' },
    category: { id: 'c2', name: 'Blazers', slug: 'blazers' },
    images: [
      { id: 'i3', colorName: 'Alabaster', url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&auto=format&fit=crop', sortOrder: 0 },
      { id: 'i4', colorName: 'Obsidian', url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&auto=format&fit=crop', sortOrder: 1 },
    ],
    variants: [
      { id: 'pv5', sku: 'BLAZ-ALA-S', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'S', price: '7900', salePrice: '6400', stockQty: 5, reservedQty: 0 },
      { id: 'pv6', sku: 'BLAZ-ALA-M', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'M', price: '7900', salePrice: '6400', stockQty: 4, reservedQty: 0 },
    ],
  },
  {
    id: 'p3',
    title: 'Architectural Trench Coat',
    slug: 'architectural-trench-coat',
    basePrice: '11500',
    gender: 'Women',
    fabricSpec: 'Water-Repellent Cotton Gabardine',
    fitType: 'oversized',
    ratingAvg: '4.9',
    reviewCount: 11,
    isFeatured: true,
    vendor: { id: 'v3', storeName: 'Monolith Wear', slug: 'monolith-wear', ratingAvg: '4.7' },
    category: { id: 'c4', name: 'Outerwear', slug: 'outerwear' },
    images: [
      { id: 'i5', colorName: 'Alabaster', url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&auto=format&fit=crop', sortOrder: 0 },
      { id: 'i6', colorName: 'Obsidian', url: 'https://images.unsplash.com/photo-1483985988635-f6777144b041?w=900&auto=format&fit=crop', sortOrder: 1 },
    ],
    variants: [
      { id: 'pv7', sku: 'TREN-ALA-M', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'M', price: '11500', salePrice: '9200', stockQty: 3, reservedQty: 0 },
      { id: 'pv8', sku: 'TREN-ALA-L', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'L', price: '11500', salePrice: '9200', stockQty: 7, reservedQty: 0 },
    ],
  },
  {
    id: 'p4',
    title: 'Handloom Khadi Panjabi',
    slug: 'handloom-khadi-panjabi',
    basePrice: '3900',
    gender: 'Men',
    fabricSpec: '100% Hand-Spun Khadi',
    fitType: 'regular',
    ratingAvg: '4.8',
    reviewCount: 18,
    isFeatured: false,
    vendor: { id: 'v2', storeName: 'Noor & Loom', slug: 'noor-and-loom', ratingAvg: '4.8' },
    category: { id: 'c3', name: 'Ethnic & Festive', slug: 'ethnic-festive' },
    images: [
      { id: 'i7', colorName: 'Alabaster', url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=900&auto=format&fit=crop', sortOrder: 0 },
      { id: 'i8', colorName: 'Obsidian', url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900&auto=format&fit=crop', sortOrder: 1 },
    ],
    variants: [
      { id: 'pv9', sku: 'KHAD-ALA-M', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'M', price: '3900', salePrice: null, stockQty: 11, reservedQty: 0 },
      { id: 'pv10', sku: 'KHAD-ALA-L', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'L', price: '3900', salePrice: null, stockQty: 9, reservedQty: 0 },
    ],
  },
  {
    id: 'p5',
    title: 'Minimalist Leather Derby',
    slug: 'minimalist-leather-derby',
    basePrice: '6500',
    gender: 'Men',
    fabricSpec: 'Full-Grain Calfskin',
    fitType: 'regular',
    ratingAvg: '4.7',
    reviewCount: 7,
    isFeatured: true,
    vendor: { id: 'v3', storeName: 'Monolith Wear', slug: 'monolith-wear', ratingAvg: '4.7' },
    category: { id: 'c5', name: 'Footwear', slug: 'footwear' },
    images: [
      { id: 'i9', colorName: 'Obsidian', url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900&auto=format&fit=crop', sortOrder: 0 },
      { id: 'i10', colorName: 'Bronze', url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&auto=format&fit=crop', sortOrder: 1 },
    ],
    variants: [
      { id: 'pv11', sku: 'DERB-OBS-M', colorName: 'Obsidian', colorHex: '#18181B', sizeLabel: 'M', price: '6500', salePrice: null, stockQty: 6, reservedQty: 0 },
    ],
  },
];
