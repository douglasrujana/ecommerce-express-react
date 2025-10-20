/**
 * CART ITEM COMPONENT
 * 
 * PROPÓSITO:
 * - Mostrar un item individual dentro del carrito
 * - Permitir modificar cantidad o eliminar item
 * - Mostrar información del producto y subtotal
 * 
 * CASOS DE USO:
 * - CartPage: Lista de items en el carrito
 * - CartSidebar: Vista rápida del carrito
 * - CheckoutPage: Revisión de items antes de comprar
 */

import React, { useState } from 'react';

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category: string;
}

interface CartItemProps {
  item: CartItem;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  readonly?: boolean;
}

export const CartItem: React.FC<CartItemProps> = ({
  item,
  onUpdateQuantity,
  onRemoveItem,
  readonly = false,
}) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity === item.quantity) return;
    
    setIsUpdating(true);
    try {
      await onUpdateQuantity(item.id, newQuantity);
    } catch (error) {
      console.error('Error updating quantity:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async () => {
    setIsUpdating(true);
    try {
      await onRemoveItem(item.id);
    } catch (error) {
      console.error('Error removing item:', error);
      setIsUpdating(false);
    }
  };

  const subtotal = item.price * item.quantity;

  return (
    <div className={`flex items-center space-x-4 py-4 ${isUpdating ? 'opacity-50' : ''}`}>
      {/* Product Image */}
      <div className="flex-shrink-0 w-16 h-16 bg-gray-200 rounded-md overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
            No Image
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-gray-900 truncate">
          {item.name}
        </h3>
        <p className="text-sm text-gray-500">{item.category}</p>
        <p className="text-sm font-medium text-gray-900">
          ${item.price.toFixed(2)}
        </p>
      </div>

      {/* Quantity Controls */}
      {!readonly && (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleQuantityChange(item.quantity - 1)}
            disabled={isUpdating || item.quantity <= 1}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            −
          </button>
          
          <span className="w-8 text-center text-sm font-medium">
            {item.quantity}
          </span>
          
          <button
            onClick={() => handleQuantityChange(item.quantity + 1)}
            disabled={isUpdating}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
      )}

      {/* Quantity Display (readonly) */}
      {readonly && (
        <div className="text-sm text-gray-600">
          Qty: {item.quantity}
        </div>
      )}

      {/* Subtotal */}
      <div className="text-sm font-medium text-gray-900 min-w-0">
        ${subtotal.toFixed(2)}
      </div>

      {/* Remove Button */}
      {!readonly && (
        <button
          onClick={handleRemove}
          disabled={isUpdating}
          className="text-red-500 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Remove item"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  );
};