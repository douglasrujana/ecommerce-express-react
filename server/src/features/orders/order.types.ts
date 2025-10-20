/**
 * ORDER TYPES - Tipos y DTOs para el Sistema de Órdenes
 * 
 * PROPÓSITO:
 * - Definir tipos TypeScript para type safety
 * - DTOs para transferencia de datos
 * - Interfaces para contratos de servicios
 * - Enums para valores constantes
 */

/**
 * ORDER STATUS ENUM
 * 
 * Estados posibles de una orden
 */
export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded'
}

/**
 * PAYMENT STATUS ENUM
 */
export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}

/**
 * ORDER ITEM DTO
 */
export interface OrderItemDto {
  productId: string;
  quantity: number;
  price: number;
  name: string;
  imageUrl?: string;
}

/**
 * CREATE ORDER DTO
 */
export interface CreateOrderDto {
  items: OrderItemDto[];
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  billingAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  paymentMethod: {
    type: 'card' | 'paypal' | 'bank_transfer';
    token?: string;
  };
  notes?: string;
}

/**
 * UPDATE ORDER STATUS DTO
 */
export interface UpdateOrderStatusDto {
  status: OrderStatus;
  reason?: string;
  trackingNumber?: string;
  estimatedDelivery?: Date;
}

/**
 * ORDER QUERY DTO
 */
export interface OrderQueryDto {
  page?: string;
  limit?: string;
  status?: OrderStatus;
  sortBy?: 'createdAt' | 'total' | 'status';
  sortOrder?: 'asc' | 'desc';
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

/**
 * BULK UPDATE ORDERS DTO
 */
export interface BulkUpdateOrdersDto {
  orderIds: string[];
  updates: {
    status?: OrderStatus;
    trackingNumber?: string;
    notes?: string;
  };
  reason?: string;
}

/**
 * ORDER RESPONSE DTO
 */
export interface OrderResponseDto {
  id: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  items: OrderItemDto[];
  shippingAddress: any;
  billingAddress?: any;
  trackingNumber?: string;
  estimatedDelivery?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * ORDER STATISTICS DTO
 */
export interface OrderStatsDto {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  ordersByStatus: Record<OrderStatus, number>;
  revenueByPeriod: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
  topProducts: Array<{
    productId: string;
    name: string;
    quantity: number;
    revenue: number;
  }>;
}

/**
 * WEBHOOK PAYLOAD TYPES
 */
export interface PaymentWebhookDto {
  id: string;
  type: 'payment.succeeded' | 'payment.failed' | 'payment.refunded';
  orderId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface ShippingWebhookDto {
  id: string;
  type: 'shipment.created' | 'shipment.in_transit' | 'shipment.delivered';
  orderId: string;
  trackingNumber: string;
  carrier: string;
  estimatedDelivery?: Date;
  timestamp: Date;
  metadata?: Record<string, any>;
}