/**
 * USE CART HOOK
 * 
 * PROPÓSITO:
 * - Hook personalizado para manejar el estado del carrito
 * - Persistencia en localStorage
 * - Funciones para agregar, actualizar, eliminar items
 * - Cálculos de totales y cantidades
 * 
 * CASOS DE USO:
 * - Todos los componentes que interactúan con el carrito
 * - Persistir carrito entre sesiones
 * - Sincronizar estado del carrito en toda la app
 */

import { useState, useEffect, useCallback } from 'react';

// Types
export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category: string;
}

interface CartState {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

interface UseCartReturn extends CartState {
  addItem: (product: Omit<CartItem, 'id' | 'quantity'>) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  getItemQuantity: (productId: string) => number;
}

// Constants
const CART_STORAGE_KEY = 'shopping_cart';
const TAX_RATE = 0.08; // 8% tax
const FREE_SHIPPING_THRESHOLD = 50;
const SHIPPING_COST = 5.99;

/**
 * CALCULATE CART TOTALS
 * 
 * Calcula todos los totales del carrito
 */
const calculateTotals = (items: CartItem[]) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * TAX_RATE;
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + tax + shipping;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    subtotal: Number(subtotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    shipping: Number(shipping.toFixed(2)),
    total: Number(total.toFixed(2)),
    itemCount,
  };
};

/**
 * LOAD CART FROM STORAGE
 * 
 * Carga el carrito desde localStorage
 */
const loadCartFromStorage = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading cart from storage:', error);
    return [];
  }
};

/**
 * SAVE CART TO STORAGE
 * 
 * Guarda el carrito en localStorage
 */
const saveCartToStorage = (items: CartItem[]) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Error saving cart to storage:', error);
  }
};

/**
 * USE CART HOOK
 * 
 * Hook principal para manejar el carrito de compras
 */
export const useCart = (): UseCartReturn => {
  const [items, setItems] = useState<CartItem[]>([]);

  // Cargar carrito inicial desde localStorage
  useEffect(() => {
    const storedItems = loadCartFromStorage();
    setItems(storedItems);
  }, []);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    saveCartToStorage(items);
  }, [items]);

  /**
   * ADD ITEM TO CART
   * 
   * Agrega un producto al carrito o incrementa la cantidad si ya existe
   */
  const addItem = useCallback((product: Omit<CartItem, 'id' | 'quantity'>) => {
    setItems(currentItems => {
      const existingItem = currentItems.find(item => item.productId === product.productId);
      
      if (existingItem) {
        // Si el producto ya está en el carrito, incrementar cantidad
        return currentItems.map(item =>
          item.productId === product.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // Si es un producto nuevo, agregarlo al carrito
        const newItem: CartItem = {
          ...product,
          id: `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          quantity: 1,
        };
        return [...currentItems, newItem];
      }
    });
  }, []);

  /**
   * REMOVE ITEM FROM CART
   * 
   * Elimina completamente un item del carrito
   */
  const removeItem = useCallback((itemId: string) => {
    setItems(currentItems => currentItems.filter(item => item.id !== itemId));
  }, []);

  /**
   * UPDATE ITEM QUANTITY
   * 
   * Actualiza la cantidad de un item específico
   */
  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }

    setItems(currentItems =>
      currentItems.map(item =>
        item.id === itemId
          ? { ...item, quantity }
          : item
      )
    );
  }, [removeItem]);

  /**
   * CLEAR CART
   * 
   * Vacía completamente el carrito
   */
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  /**
   * CHECK IF PRODUCT IS IN CART
   * 
   * Verifica si un producto está en el carrito
   */
  const isInCart = useCallback((productId: string) => {
    return items.some(item => item.productId === productId);
  }, [items]);

  /**
   * GET ITEM QUANTITY
   * 
   * Obtiene la cantidad de un producto específico en el carrito
   */
  const getItemQuantity = useCallback((productId: string) => {
    const item = items.find(item => item.productId === productId);
    return item ? item.quantity : 0;
  }, [items]);

  // Calcular totales
  const totals = calculateTotals(items);

  return {
    items,
    ...totals,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    isInCart,
    getItemQuantity,
  };
};