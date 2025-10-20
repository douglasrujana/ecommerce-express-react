import { api } from './api';
import { Order, CreateOrderRequest } from '../types';

/**
 * Servicio para manejar las operaciones relacionadas con órdenes
 */
export const ordersApi = {
  /**
   * Obtiene todas las órdenes del usuario actual
   */
  getOrders: async (): Promise<Order[]> => {
    const response = await api.get('/orders');
    return response.data;
  },

  /**
   * Obtiene una orden específica por ID
   */
  getOrderById: async (id: string): Promise<Order> => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  /**
   * Crea una nueva orden
   */
  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  /**
   * Actualiza el estado de una orden
   */
  updateOrderStatus: async (id: string, status: string): Promise<Order> => {
    const response = await api.patch(`/orders/${id}/status`, { status });
    return response.data;
  },

  /**
   * Cancela una orden
   */
  cancelOrder: async (id: string): Promise<Order> => {
    const response = await api.patch(`/orders/${id}/cancel`);
    return response.data;
  }
};