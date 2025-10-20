/**
 * ORDER SERVICE - Servicio de Órdenes con Lógica de Negocio
 */

import { PrismaClient } from '@prisma/client';
import { CreateOrderDto, OrderResponseDto, OrderQueryDto, OrderStatsDto } from './order.types.js';

const prisma = new PrismaClient();

export class OrderService {
  async healthCheck() {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { database: 'healthy' };
    } catch (error) {
      return { database: 'unhealthy', error: error.message };
    }
  }

  async createOrder(orderData: CreateOrderDto & { userId: string }): Promise<OrderResponseDto> {
    // Calculate totals
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 50 ? 0 : 5.99; // Free shipping over $50
    const total = subtotal + tax + shipping;

    // Create order in database
    const order = await prisma.order.create({
      data: {
        userId: orderData.userId,
        total,
        status: 'PENDING',
        items: {
          create: orderData.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          }))
        }
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });

    return {
      id: order.id,
      userId: order.userId,
      status: order.status as any,
      paymentStatus: 'pending' as any,
      total: order.total,
      subtotal,
      tax,
      shipping,
      items: orderData.items,
      shippingAddress: orderData.shippingAddress,
      billingAddress: orderData.billingAddress,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    };
  }

  async getUserOrders(userId: string, query: any) {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(query.limit) || 10,
      skip: ((parseInt(query.page) || 1) - 1) * (parseInt(query.limit) || 10)
    });

    return {
      orders,
      pagination: {
        page: parseInt(query.page) || 1,
        limit: parseInt(query.limit) || 10,
        total: await prisma.order.count({ where: { userId } })
      }
    };
  }

  async getOrderById(orderId: string): Promise<OrderResponseDto | null> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });

    if (!order) return null;

    return {
      id: order.id,
      userId: order.userId,
      status: order.status as any,
      paymentStatus: 'pending' as any,
      total: order.total,
      subtotal: order.total * 0.85, // Approximate
      tax: order.total * 0.08,
      shipping: order.total > 50 ? 0 : 5.99,
      items: order.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        name: item.product.name,
        imageUrl: item.product.imageUrl
      })),
      shippingAddress: {},
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    };
  }

  async updateOrderStatus(orderId: string, updateData: any) {
    return await prisma.order.update({
      where: { id: orderId },
      data: {
        status: updateData.status,
        updatedAt: new Date()
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }

  async cancelOrder(orderId: string, cancelData: any) {
    return await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date()
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }

  async getAllOrders(query: any) {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            product: true
          }
        },
        user: true
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(query.limit) || 20,
      skip: ((parseInt(query.page) || 1) - 1) * (parseInt(query.limit) || 20)
    });

    return {
      orders,
      pagination: {
        page: parseInt(query.page) || 1,
        limit: parseInt(query.limit) || 20,
        total: await prisma.order.count()
      }
    };
  }

  async getOrderStatistics(period: string): Promise<OrderStatsDto> {
    // Mock statistics for demo
    return {
      totalOrders: 150,
      totalRevenue: 25000,
      averageOrderValue: 166.67,
      ordersByStatus: {
        pending: 10,
        processing: 5,
        shipped: 8,
        delivered: 120,
        cancelled: 5,
        refunded: 2
      },
      revenueByPeriod: [
        { date: '2025-01-01', revenue: 5000, orders: 30 },
        { date: '2025-01-02', revenue: 7500, orders: 45 },
        { date: '2025-01-03', revenue: 6200, orders: 37 }
      ],
      topProducts: [
        { productId: '1', name: 'iPhone 15', quantity: 25, revenue: 12500 },
        { productId: '2', name: 'MacBook Pro', quantity: 10, revenue: 15000 }
      ]
    };
  }

  async bulkUpdateOrders(bulkData: any, adminId: string) {
    // Mock bulk update for demo
    return {
      updated: bulkData.orderIds.length,
      failed: 0,
      errors: []
    };
  }

  async isWebhookProcessed(webhookId: string, type: string): Promise<boolean> {
    // Mock webhook processing check
    return false;
  }

  async processPaymentWebhook(webhookData: any): Promise<void> {
    // Mock payment webhook processing
    console.log('Processing payment webhook:', webhookData);
  }

  async processShippingWebhook(webhookData: any): Promise<void> {
    // Mock shipping webhook processing
    console.log('Processing shipping webhook:', webhookData);
  }
}