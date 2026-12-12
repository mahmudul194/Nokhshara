import type { ProductSummary } from '@/types/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function serverApiGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export const FALLBACK_CATEGORIES = [
  { id: 'c1', name: 'Men', slug: 'men', imageUrl: '/images/categories/men.webp', _count: { products: 12 } },
  { id: 'c2', name: 'Women', slug: 'women', imageUrl: '/images/categories/women.webp', _count: { products: 14 } },
  { id: 'c3', name: 'Ethnic & Festive', slug: 'ethnic-festive', imageUrl: '/images/categories/ethnic.webp', _count: { products: 6 } },
  { id: 'c4', name: 'Outerwear', slug: 'outerwear', imageUrl: '/images/categories/outerwear.webp', _count: { products: 5 } },
  { id: 'c5', name: 'Footwear', slug: 'footwear', imageUrl: '/images/categories/footwear.webp', _count: { products: 4 } },
  { id: 'c6', name: 'Accessories', slug: 'accessories', imageUrl: '/images/categories/accessories.webp', _count: { products: 5 } },
];

export const FALLBACK_VENDORS = [
  { id: 'v1', storeName: 'Serein Studio', slug: 'serein-studio', city: 'Dhaka', niche: 'Minimalist Tailoring & Linen', ratingAvg: '4.9', logoUrl: '/images/vendors/serein-logo.webp', bannerUrl: '/images/vendors/serein-cover.webp', _count: { products: 12, followers: 480 } },
  { id: 'v2', storeName: 'Noor & Loom', slug: 'noor-and-loom', city: 'Chattogram', niche: 'Contemporary Ethnic & Handloom', ratingAvg: '4.8', logoUrl: '/images/vendors/noor-logo.webp', bannerUrl: '/images/vendors/noor-cover.webp', _count: { products: 10, followers: 390 } },
  { id: 'v3', storeName: 'Monolith Wear', slug: 'monolith-wear', city: 'Dhaka', niche: 'Outerwear, Knitwear & Footwear', ratingAvg: '4.7', logoUrl: '/images/vendors/monolith-logo.webp', bannerUrl: '/images/vendors/monolith-cover.webp', _count: { products: 10, followers: 310 } },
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
      { id: 'i1', colorName: 'Alabaster', url: '/images/products/shirt-1.webp', sortOrder: 0 },
      { id: 'i2', colorName: 'Obsidian', url: '/images/products/shirt-2.webp', sortOrder: 1 },
      { id: 'i3', colorName: 'Bronze', url: '/images/products/shirt-3.webp', sortOrder: 2 },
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
      { id: 'i4', colorName: 'Alabaster', url: '/images/products/blazer-1.webp', sortOrder: 0 },
      { id: 'i5', colorName: 'Obsidian', url: '/images/products/blazer-2.webp', sortOrder: 1 },
      { id: 'i6', colorName: 'Bronze', url: '/images/products/blazer-3.webp', sortOrder: 2 },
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
      { id: 'i7', colorName: 'Alabaster', url: '/images/products/coat-1.webp', sortOrder: 0 },
      { id: 'i8', colorName: 'Obsidian', url: '/images/products/coat-2.webp', sortOrder: 1 },
      { id: 'i9', colorName: 'Bronze', url: '/images/products/coat-3.webp', sortOrder: 2 },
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
      { id: 'i10', colorName: 'Alabaster', url: '/images/products/dress-1.webp', sortOrder: 0 },
      { id: 'i11', colorName: 'Obsidian', url: '/images/products/dress-2.webp', sortOrder: 1 },
      { id: 'i12', colorName: 'Bronze', url: '/images/products/dress-3.webp', sortOrder: 2 },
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
      { id: 'i13', colorName: 'Obsidian', url: '/images/products/shoe-1.webp', sortOrder: 0 },
      { id: 'i14', colorName: 'Bronze', url: '/images/products/shoe-2.webp', sortOrder: 1 },
      { id: 'i15', colorName: 'Alabaster', url: '/images/products/shoe-3.webp', sortOrder: 2 },
    ],
    variants: [
      { id: 'pv11', sku: 'DERB-OBS-M', colorName: 'Obsidian', colorHex: '#18181B', sizeLabel: 'M', price: '6500', salePrice: null, stockQty: 6, reservedQty: 0 },
    ],
  },
  {
    id: 'p6',
    title: 'Pleated Wool-Blend Trouser',
    slug: 'pleated-wool-blend-trouser',
    basePrice: '4800',
    gender: 'Men',
    fabricSpec: '70% Virgin Wool, 30% Viscose',
    fitType: 'regular',
    ratingAvg: '4.8',
    reviewCount: 12,
    isFeatured: true,
    vendor: { id: 'v1', storeName: 'Serein Studio', slug: 'serein-studio', ratingAvg: '4.9' },
    category: { id: 'c6', name: 'Trousers', slug: 'trousers' },
    images: [
      { id: 'i16', colorName: 'Obsidian', url: '/images/products/trouser-1.webp', sortOrder: 0 },
      { id: 'i17', colorName: 'Alabaster', url: '/images/products/trouser-2.webp', sortOrder: 1 },
      { id: 'i18', colorName: 'Bronze', url: '/images/products/trouser-3.webp', sortOrder: 2 },
    ],
    variants: [
      { id: 'pv12', sku: 'TROU-OBS-M', colorName: 'Obsidian', colorHex: '#18181B', sizeLabel: 'M', price: '4800', salePrice: null, stockQty: 10, reservedQty: 0 },
    ],
  },
  {
    id: 'p7',
    title: 'Merino Ribbed Mock-Neck',
    slug: 'merino-ribbed-mock-neck',
    basePrice: '4200',
    gender: 'Women',
    fabricSpec: '100% Extra-Fine Merino',
    fitType: 'slim',
    ratingAvg: '4.9',
    reviewCount: 15,
    isFeatured: true,
    vendor: { id: 'v3', storeName: 'Monolith Wear', slug: 'monolith-wear', ratingAvg: '4.7' },
    category: { id: 'c7', name: 'Knitwear', slug: 'knitwear' },
    images: [
      { id: 'i19', colorName: 'Alabaster', url: '/images/products/knit-1.webp', sortOrder: 0 },
      { id: 'i20', colorName: 'Obsidian', url: '/images/products/knit-2.webp', sortOrder: 1 },
      { id: 'i21', colorName: 'Bronze', url: '/images/products/knit-3.webp', sortOrder: 2 },
    ],
    variants: [
      { id: 'pv13', sku: 'KNIT-ALA-S', colorName: 'Alabaster', colorHex: '#EDEAE2', sizeLabel: 'S', price: '4200', salePrice: null, stockQty: 7, reservedQty: 0 },
    ],
  },
  {
    id: 'p8',
    title: 'Structured Canvas Tote',
    slug: 'structured-canvas-tote',
    basePrice: '2900',
    gender: 'Unisex',
    fabricSpec: '18oz Waxed Canvas & Leather',
    fitType: 'regular',
    ratingAvg: '4.7',
    reviewCount: 8,
    isFeatured: false,
    vendor: { id: 'v2', storeName: 'Noor & Loom', slug: 'noor-and-loom', ratingAvg: '4.8' },
    category: { id: 'c8', name: 'Accessories', slug: 'accessories' },
    images: [
      { id: 'i22', colorName: 'Bronze', url: '/images/products/bag-1.webp', sortOrder: 0 },
      { id: 'i23', colorName: 'Obsidian', url: '/images/products/bag-2.webp', sortOrder: 1 },
      { id: 'i24', colorName: 'Alabaster', url: '/images/products/bag-3.webp', sortOrder: 2 },
    ],
    variants: [
      { id: 'pv14', sku: 'TOTE-BRZ-M', colorName: 'Bronze', colorHex: '#8C6239', sizeLabel: 'M', price: '2900', salePrice: null, stockQty: 14, reservedQty: 0 },
    ],
  },
];
