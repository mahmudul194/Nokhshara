export type UserRole = 'customer' | 'vendor' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  phone?: string | null;
  fullName: string;
  avatarUrl?: string | null;
  role: UserRole;
  preferredCurrency: 'BDT' | 'USD' | 'EUR';
  preferredSizes?: Record<string, string>;
  notificationPrefs?: {
    orderEmail: boolean;
    orderSms: boolean;
    backInStock: boolean;
    editorialDrops: boolean;
  };
  emailVerified: boolean;
  phoneVerified?: boolean;
  vendor?: {
    id: string;
    storeName: string;
    slug: string;
    status: 'pending' | 'approved' | 'suspended' | 'rejected';
  } | null;
}

export interface ProductVariant {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  price: string;
  priceOverride?: string | null;
  salePrice: string | null;
  stockQty: number;
  reservedQty: number;
}

export interface ProductImage {
  id: string;
  colorName: string | null;
  url: string;
  altText?: string | null;
  sortOrder: number;
}

export interface ProductSummary {
  id: string;
  title: string;
  slug: string;
  basePrice: string;
  compareAtPrice?: string | null;
  gender: string;
  fabricSpec?: string | null;
  fitType: string;
  ratingAvg: string;
  ratingCount?: number;
  reviewCount: number;
  isFeatured: boolean;
  vendor: {
    id: string;
    storeName: string;
    slug: string;
    ratingAvg?: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  images: ProductImage[];
  variants: ProductVariant[];
}
