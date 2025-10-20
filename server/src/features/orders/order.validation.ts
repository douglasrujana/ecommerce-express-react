/**
 * ORDER VALIDATION SCHEMAS - Validación con Zod
 */

import { z } from 'zod';
import { OrderStatus, PaymentStatus } from './order.types.js';

/**
 * ORDER ITEM SCHEMA
 */
export const orderItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(100, 'Quantity cannot exceed 100'),
  price: z.number().positive('Price must be positive'),
  name: z.string().min(1, 'Product name is required'),
  imageUrl: z.string().url().optional()
});

/**
 * ADDRESS SCHEMA
 */
export const addressSchema = z.object({
  street: z.string().min(5, 'Street address must be at least 5 characters'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  zipCode: z.string().regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code format'),
  country: z.string().min(2, 'Country must be at least 2 characters')
});

/**
 * PAYMENT METHOD SCHEMA
 */
export const paymentMethodSchema = z.object({
  type: z.enum(['card', 'paypal', 'bank_transfer']),
  token: z.string().optional()
});

/**
 * CREATE ORDER SCHEMA
 */
export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item'),
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  paymentMethod: paymentMethodSchema,
  notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional()
});

/**
 * UPDATE ORDER STATUS SCHEMA
 */
export const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  reason: z.string().max(200, 'Reason cannot exceed 200 characters').optional(),
  trackingNumber: z.string().optional(),
  estimatedDelivery: z.string().datetime().optional()
});

/**
 * ORDER ID SCHEMA
 */
export const orderIdSchema = z.object({
  id: z.string().min(1, 'Order ID is required')
});

/**
 * ORDER QUERY SCHEMA
 */
export const orderQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
  status: z.nativeEnum(OrderStatus).optional(),
  sortBy: z.enum(['createdAt', 'total', 'status']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional()
});

/**
 * BULK UPDATE SCHEMA
 */
export const bulkUpdateOrdersSchema = z.object({
  orderIds: z.array(z.string()).min(1).max(1000),
  updates: z.object({
    status: z.nativeEnum(OrderStatus).optional(),
    trackingNumber: z.string().optional(),
    notes: z.string().max(500).optional()
  }),
  reason: z.string().max(200).optional()
});