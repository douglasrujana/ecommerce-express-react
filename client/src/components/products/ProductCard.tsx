/**
 * PRODUCT CARD COMPONENT - JONY IVE INSPIRED
 * 
 * FILOSOFÍA DE DISEÑO:
 * - "Simplicity is the ultimate sophistication"
 * - Espacios generosos y respirables
 * - Materiales auténticos (sombras sutiles, bordes suaves)
 * - Interacciones naturales y fluidas
 * - Jerarquía visual clara
 * 
 * INSPIRACIÓN: iPhone packaging, Apple Store displays
 */

import React from 'react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  category: {
    id: string;
    name: string;
  };
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string) => void;
  onViewDetails?: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onViewDetails,
}) => {
  const handleAddToCart = () => {
    onAddToCart?.(product.id);
  };

  const handleViewDetails = () => {
    onViewDetails?.(product.id);
  };

  return (
    <div className="card group animate-fade-in">
      {/* Product Image - Hero element like Apple product photos */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-64 w-full object-cover object-center transition-all duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              // Fallback si la imagen no carga
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              target.nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : null}
        
        {/* Fallback placeholder - Always present but hidden if image loads */}
        <div className={`h-64 w-full flex items-center justify-center ${product.imageUrl ? 'hidden' : ''}`}>
          <div className="text-center">
            <div className="text-6xl text-gray-300 mb-2">📦</div>
            <span className="text-sm text-gray-400 font-medium">Product Image</span>
          </div>
        </div>
        
        {/* Subtle overlay on hover - like Apple's interactive elements */}
        <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
      </div>

      {/* Product Info - Generous spacing like Apple's typography */}
      <div className="p-6">
        {/* Category - Subtle like Apple's product categories */}
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
          {product.category.name}
        </p>
        
        {/* Product Name - Clear hierarchy like Apple product names */}
        <h3 className="text-lg font-semibold text-gray-900 mb-3 leading-tight">
          {product.name}
        </h3>
        
        {/* Description - Readable like Apple's product descriptions */}
        <p className="text-sm text-gray-600 mb-6 leading-relaxed line-clamp-2">
          {product.description}
        </p>
        
        {/* Price - Prominent like Apple's pricing */}
        <div className="mb-6">
          <span className="text-2xl font-bold text-gray-900">
            ${product.price.toFixed(2)}
          </span>
        </div>
        
        {/* Actions - Clean button design inspired by iOS */}
        <div className="flex gap-3">
          <button
            onClick={handleViewDetails}
            className="btn btn-secondary flex-1 text-sm"
          >
            Details
          </button>
          <button
            onClick={handleAddToCart}
            className="btn btn-primary flex-1 text-sm"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};