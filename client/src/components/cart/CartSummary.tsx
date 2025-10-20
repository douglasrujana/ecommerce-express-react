/**
 * CART SUMMARY COMPONENT
 * 
 * PROPÓSITO:
 * - Mostrar resumen del carrito: subtotal, impuestos, total
 * - Proporcionar botón de checkout
 * - Mostrar información adicional como envío
 * 
 * CASOS DE USO:
 * - CartPage: Resumen lateral del carrito
 * - CheckoutPage: Resumen final antes de pagar
 * - CartSidebar: Resumen rápido
 */

import React from 'react';

interface CartSummaryProps {
  subtotal: number;
  tax?: number;
  shipping?: number;
  discount?: number;
  total: number;
  itemCount: number;
  onCheckout?: () => void;
  onContinueShopping?: () => void;
  isCheckoutDisabled?: boolean;
  checkoutButtonText?: string;
  showContinueShopping?: boolean;
}

export const CartSummary: React.FC<CartSummaryProps> = ({
  subtotal,
  tax = 0,
  shipping = 0,
  discount = 0,
  total,
  itemCount,
  onCheckout,
  onContinueShopping,
  isCheckoutDisabled = false,
  checkoutButtonText = 'Proceed to Checkout',
  showContinueShopping = true,
}) => {
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;

  return (
    <div className="bg-gray-50 rounded-lg p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        Order Summary
      </h3>

      {/* Item Count */}
      <div className="flex justify-between text-sm text-gray-600 mb-3">
        <span>Items ({itemCount})</span>
        <span>{formatPrice(subtotal)}</span>
      </div>

      {/* Shipping */}
      {shipping > 0 && (
        <div className="flex justify-between text-sm text-gray-600 mb-3">
          <span>Shipping</span>
          <span>{formatPrice(shipping)}</span>
        </div>
      )}

      {/* Free Shipping Message */}
      {shipping === 0 && subtotal > 0 && (
        <div className="flex justify-between text-sm text-green-600 mb-3">
          <span>Shipping</span>
          <span>Free</span>
        </div>
      )}

      {/* Tax */}
      {tax > 0 && (
        <div className="flex justify-between text-sm text-gray-600 mb-3">
          <span>Tax</span>
          <span>{formatPrice(tax)}</span>
        </div>
      )}

      {/* Discount */}
      {discount > 0 && (
        <div className="flex justify-between text-sm text-green-600 mb-3">
          <span>Discount</span>
          <span>-{formatPrice(discount)}</span>
        </div>
      )}

      {/* Divider */}
      <div className="border-t border-gray-200 my-4"></div>

      {/* Total */}
      <div className="flex justify-between text-lg font-medium text-gray-900 mb-6">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>

      {/* Free Shipping Threshold */}
      {subtotal > 0 && subtotal < 50 && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
          <p className="text-sm text-blue-800">
            Add {formatPrice(50 - subtotal)} more for free shipping!
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {/* Checkout Button */}
        {onCheckout && (
          <button
            onClick={onCheckout}
            disabled={isCheckoutDisabled || itemCount === 0}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {checkoutButtonText}
          </button>
        )}

        {/* Continue Shopping Button */}
        {showContinueShopping && onContinueShopping && (
          <button
            onClick={onContinueShopping}
            className="w-full bg-white text-gray-700 py-3 px-4 rounded-md font-medium border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            Continue Shopping
          </button>
        )}
      </div>

      {/* Security Badge */}
      <div className="mt-6 flex items-center justify-center text-sm text-gray-500">
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        Secure checkout
      </div>
    </div>
  );
};