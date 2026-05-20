export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR' | 'VIEWER';
  storeId?: string;
  store?: Store;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  plan: 'FREE' | 'LIVE_SINGLE' | 'MONTHLY' | 'ANNUAL';
  currency: string;
  timezone?: string;
  settings?: Record<string, any>;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  imageUrl?: string;
  costPrice: number;
  salePrice: number;
  totalStock: number;
  hasVariants: boolean;
  isActive: boolean;
  lotId?: string;
  lot?: Lot;
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  productId: string;
  size?: string;
  color?: string;
  sku?: string;
  stock: number;
  costPrice?: number;
  salePrice?: number;
  locationId?: string;
  location?: Location;
}

export interface Location {
  id: string;
  name: string;
  description?: string;
}

export interface Lot {
  id: string;
  name: string;
  description?: string;
  investment: number;
  status: 'ACTIVE' | 'CLOSED' | 'ARCHIVED';
}

export interface Customer {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  city?: string;
  zone?: string;
  address?: string;
  reference?: string;
  notes?: string;
  tags: CustomerTag[];
  totalOrders: number;
  totalSpent: number;
}

export type CustomerTag = 'FREQUENT' | 'PREMIUM' | 'CONFLICTIVE' | 'DEFAULTER' | 'LIVE_FREQUENT' | 'NEW' | 'VIP';

export interface Live {
  id: string;
  title: string;
  platform: 'TIKTOK' | 'FACEBOOK' | 'INSTAGRAM' | 'WHATSAPP' | 'OTHER';
  status: 'SCHEDULED' | 'ACTIVE' | 'PAUSED' | 'ENDED';
  keyword?: string;
  startedAt?: string;
  endedAt?: string;
  totalSales: number;
  totalRevenue: number;
  products?: LiveProduct[];
  orders?: Order[];
}

export interface LiveProduct {
  id: string;
  liveId: string;
  productId: string;
  product?: Product;
  variantId?: string;
  livePrice: number;
  keyword?: string;
  position: number;
  status: 'PENDING' | 'ACTIVE' | 'SOLD' | 'CANCELLED' | 'EXPIRED';
  soldAt?: string;
  timerEnd?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  source: 'LIVE' | 'MANUAL' | 'POS' | 'MARKETPLACE';
  customer?: Customer;
  customerId?: string;
  liveId?: string;
  live?: Live;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryMethod: 'PICKUP' | 'DELIVERY' | 'SHIPPING';
  items: OrderItem[];
  payments?: Payment[];
  subtotal: number;
  discount: number;
  total: number;
  notes?: string;
  paymentDeadline?: string;
  city?: string;
  zone?: string;
  address?: string;
  trackingCode?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | 'PENDING_DATA'
  | 'PAID'
  | 'PREPARING'
  | 'READY'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'NOT_PICKED'
  | 'CANCELLED'
  | 'RETURNED';

export type PaymentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'REFUNDED' | 'FAILED';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product?: Product;
  variantId?: string;
  name: string;
  sku?: string;
  size?: string;
  color?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Payment {
  id: string;
  orderId: string;
  method: 'QR' | 'CASH' | 'TRANSFER' | 'CARD' | 'WHATSAPP_PAY' | 'OTHER';
  amount: number;
  reference?: string;
  status: PaymentStatus;
  proofUrl?: string;
  paidAt?: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  orderId?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_DATA: 'Pendiente datos',
  PAID: 'Pagado',
  PREPARING: 'Preparando',
  READY: 'Listo',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  NOT_PICKED: 'No recogido',
  CANCELLED: 'Cancelado',
  RETURNED: 'Devuelto',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING_DATA: 'warning',
  PAID: 'success',
  PREPARING: 'info',
  READY: 'brand',
  SHIPPED: 'info',
  DELIVERED: 'success',
  NOT_PICKED: 'error',
  CANCELLED: 'surface',
  RETURNED: 'error',
};
