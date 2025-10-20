/**
 * ORDER VALIDATION SERVICE - Servicio de Validación de Órdenes
 * 
 * PROPÓSITO:
 * - Validar reglas de negocio para órdenes
 * - Verificar transiciones de estado válidas
 * - Validar permisos de cancelación
 * - Implementar lógica de validación compleja
 */

import { z } from 'zod';
import { OrderStatus, PaymentStatus } from './order.types.js';

export interface ValidationResult {
  isValid: boolean;
  errors?: string[];
  reason?: string;
  currentStatus?: OrderStatus;
}

export class OrderValidationService {
  
  /**
   * Validar creación de orden
   */
  async validateCreateOrder(orderData: any, userId: string): Promise<ValidationResult> {
    try {
      // Validar que el usuario esté autenticado
      if (!userId) {
        return {
          isValid: false,
          errors: ['User authentication required']
        };
      }

      // Validar datos básicos de la orden
      if (!orderData.items || orderData.items.length === 0) {
        return {
          isValid: false,
          errors: ['Order must contain at least one item']
        };
      }

      // Validar stock disponible (simulado)
      for (const item of orderData.items) {
        if (item.quantity <= 0) {
          return {
            isValid: false,
            errors: [`Invalid quantity for item ${item.productId}`]
          };
        }
      }

      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        errors: ['Validation error occurred']
      };
    }
  }

  /**
   * Validar transición de estado
   */
  async validateStatusTransition(orderId: string, newStatus: OrderStatus): Promise<ValidationResult> {
    try {
      // Simular obtener estado actual (en implementación real sería desde BD)
      const currentStatus = OrderStatus.PENDING; // Simulado
      
      const validTransitions: Record<OrderStatus, OrderStatus[]> = {
        [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
        [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
        [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
        [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
        [OrderStatus.DELIVERED]: [],
        [OrderStatus.CANCELLED]: []
      };

      const allowedTransitions = validTransitions[currentStatus] || [];
      
      if (!allowedTransitions.includes(newStatus)) {
        return {
          isValid: false,
          reason: `Cannot transition from ${currentStatus} to ${newStatus}`,
          currentStatus
        };
      }

      return { 
        isValid: true, 
        currentStatus 
      };
    } catch (error) {
      return {
        isValid: false,
        reason: 'Error validating status transition'
      };
    }
  }

  /**
   * Validar cancelación de orden
   */
  async validateCancellation(orderId: string, userId: string, isAdmin: boolean): Promise<ValidationResult> {
    try {
      // Simular obtener orden (en implementación real sería desde BD)
      const order = {
        id: orderId,
        userId: 'user123', // Simulado
        status: OrderStatus.PENDING
      };

      // Verificar que la orden existe
      if (!order) {
        return {
          isValid: false,
          reason: 'Order not found'
        };
      }

      // Verificar permisos
      if (!isAdmin && order.userId !== userId) {
        return {
          isValid: false,
          reason: 'Access denied'
        };
      }

      // Verificar que el estado permite cancelación
      const cancellableStatuses = [OrderStatus.PENDING, OrderStatus.CONFIRMED];
      if (!cancellableStatuses.includes(order.status)) {
        return {
          isValid: false,
          reason: `Cannot cancel order with status ${order.status}`
        };
      }

      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        reason: 'Error validating cancellation'
      };
    }
  }
}