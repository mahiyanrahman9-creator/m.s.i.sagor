export type ProductCategory = 'Audio' | 'Wearables' | 'Charging' | 'Workspace';

export interface ProductVariant {
  id: string;
  label: string;
  swatch: string;
  priceDelta?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export type ProductVisualType =
  | 'headphones'
  | 'earbuds'
  | 'speaker'
  | 'watch'
  | 'band'
  | 'powerbank'
  | 'gancharger'
  | 'keyboard'
  | 'mouse';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  summary: string;
  description: string;
  availability: 'In Stock' | 'Limited Run' | 'Out of Stock';
  warranty: string;
  visualType: ProductVisualType;
  variants: ProductVariant[];
  specs: ProductSpec[];
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type PaymentMethod = 'bkash' | 'nagad' | 'card' | 'cod';

export type DeliveryZone = 'dhaka' | 'outside';

export type OrderStatus =
  | 'Pending Wallet Verification'
  | 'Confirmed — Preparing Dispatch'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  zone: DeliveryZone;
  notes: string;
}

export interface PaymentDetails {
  method: PaymentMethod;
  walletNumber?: string;
  transactionId?: string;
  cardHolder?: string;
  cardLast4?: string;
}

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: CustomerDetails;
  payment: PaymentDetails;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

export interface StoreSettings {
  name: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  merchantNumber: string;
  location: string;
  freeShippingThreshold: number;
  dhakaShippingFee: number;
  outsideShippingFee: number;
}
