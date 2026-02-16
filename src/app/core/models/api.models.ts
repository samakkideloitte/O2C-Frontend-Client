// shared types that match the backend DTOs

export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: 'Customer' | 'Admin';
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'Customer' | 'Admin';
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CatalogItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stockQty: number;
  imageUrl: string;
  inStock: boolean;
}

export interface CatalogDetail extends CatalogItem {
  description: string;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
}

export interface OrderLine {
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PaymentSnapshot {
  paymentId: string;
  status: string;
  amount: number;
}

export interface ShipmentSnapshot {
  shipmentId: string;
  status: string;
  trackingNumber: string | null;
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  contactEmail: string;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostcode: string;
  shippingCountry: string;
  deliveryOption: string;
  promoCode: string | null;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  createdAt: string;
  lines: OrderLine[];
  latestPayment: PaymentSnapshot | null;
  latestShipment: ShipmentSnapshot | null;
}

export interface PaymentResult {
  paymentId: string;
  status: string;
  failureReason: string | null;
}

export interface PaymentDetail {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  failureReason: string | null;
  refundedAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShipmentDto {
  id: string;
  orderId: string;
  trackingNumber: string;
  carrier: string;
  status: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
}

export interface ShipmentEvent {
  status: string;
  description: string;
  location: string | null;
  occurredAt: string;
}

export interface ShipmentDetail {
  id: string;
  orderId: string;
  trackingNumber: string;
  carrier: string;
  status: string;
  shipToAddress: string;
  shipToCity: string;
  shipToPostcode: string;
  shipToCountry: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  events: ShipmentEvent[];
}

export interface DashboardData {
  paymentFailures: number;
  ordersPendingTooLong: number;
  shipmentsStuck: number;
  ordersLastHour: number;
  ordersLastDay: number;
  revenueLastDay: number;
}

export interface AuditEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  performedBy: string | null;
  reason: string | null;
  details: string | null;
  correlationId: string | null;
  occurredAt: string;
}

export interface ApiError {
  message: string;
  correlationId?: string;
  errors?: any;
}

// cart is client-side only
export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  inStock: boolean;
  stockQty: number;
}
