export type Locale = 'fr' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type AppView = 'storefront' | 'admin' | 'installer' | 'package';
export type StorePage =
  | 'home'
  | 'shop'
  | 'track'
  | 'about'
  | 'contact'
  | 'faq'
  | 'shipping'
  | 'terms'
  | 'privacy';

export type OrderStatus =
  | 'new'
  | 'pending_confirmation'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type ZelligePatternId =
  | 'none'
  | 'tlemcen_star'
  | 'maghrebi_diamond'
  | 'andalus_scallop'
  | 'zellige_cross'
  | 'custom';

export interface BilingualText {
  fr: string;
  ar: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: BilingualText;
  color?: string;
  size?: string;
  fragrance?: string;
  weight?: string;
  priceOverride?: number;
  stockQty: number;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  categorySlug: string;
  name: BilingualText;
  shortDesc: BilingualText;
  description: BilingualText;
  origin: BilingualText;
  image: string;
  gallery: string[];
  price: number;
  salePrice?: number;
  costPrice?: number;
  stockQty: number;
  lowStockThreshold: number;
  unlimitedStock?: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  status: 'published' | 'draft';
  variants: ProductVariant[];
}

export interface Category {
  slug: string;
  name: BilingualText;
  description: BilingualText;
  image?: string;
}

export interface WilayaRate {
  id: number;
  code: string;
  nameFr: string;
  nameAr: string;
  homeFee: number;
  officeFee: number;
  etaMin: number;
  etaMax: number;
  freeThreshold: number;
  homeEnabled: boolean;
  officeEnabled: boolean;
  isActive: boolean;
  communes: string[];
}

export interface CartItem {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  nameFr: string;
  nameAr: string;
  variantLabel?: string;
  unitPrice: number;
  unitCost?: number;
  quantity: number;
}

export interface Order {
  id: string;
  ref: string;
  customerName: string;
  customerPhone: string;
  wilayaId: number;
  commune: string;
  address: string;
  deliveryMethod: 'home' | 'office';
  status: OrderStatus;
  couponCode?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  costTotal?: number;
  notes?: string;
  internalNotes?: string;
  createdAt: string;
  items: OrderItemSnapshot[];
  history: { status: OrderStatus; at: string; note: string }[];
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'order_sale' | 'order_cancel' | 'restock' | 'manual_adjustment';
  delta: number;
  stockAfter: number;
  reason: string;
  at: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  at: string;
}

export interface ZelligeSettings {
  enabled: boolean;
  pattern: ZelligePatternId;
  opacity: number;
  scale: number;
  customDataUrl?: string;
  heroEnabled: boolean;
  featuredEnabled: boolean;
  heritageEnabled: boolean;
}

export interface StoreSettings {
  storeName: string;
  phone: string;
  email: string;
  address: BilingualText;
  freeShippingGlobal: number;
  heroTitle: BilingualText;
  heroSubtitle: BilingualText;
  zellige: ZelligeSettings;
}

export type AdminRoleSlug =
  | 'super_admin'
  | 'admin'
  | 'orders_manager'
  | 'products_manager'
  | 'inventory_manager'
  | 'support'
  | 'reports_viewer';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: AdminRoleSlug;
  lastLogin: string;
  status: 'active' | 'suspended';
}
