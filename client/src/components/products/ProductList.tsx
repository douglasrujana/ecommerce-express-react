/**
 * PRODUCT LIST COMPONENT
 * 
 * PROPÓSITO:
 * - Renderizar una lista/grid de productos usando ProductCard
 * - Manejar estados de loading, error y empty
 * - Proporcionar layout responsivo
 * 
 * CASOS DE USO:
 * - HomePage: Mostrar todos los productos
 * - CategoryPage: Productos filtrados por categoría
 * - SearchPage: Resultados de búsqueda
 */

import React from 'react';
import { ProductCard } from './ProductCard';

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

interface ProductListProps {
  products: Product[];
  loading?: boolean;
  error?: string;
  onAddToCart?: (productId: string) => void;
  onViewDetails?: (productId: string) => void;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  loading = false,
  error,
  onAddToCart,
  onViewDetails,
}) => {
  // Loading State - Elegant skeleton inspired by Apple's loading states
  if (loading) {
    return (
      <div className="grid-responsive">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="card">
            <div className="h-64 skeleton"></div>
            <div className="p-6">
              <div className="h-3 skeleton rounded mb-3 w-20"></div>
              <div className="h-5 skeleton rounded mb-3"></div>
              <div className="h-4 skeleton rounded mb-6 w-3/4"></div>
              <div className="h-6 skeleton rounded mb-6 w-24"></div>
              <div className="flex gap-3">
                <div className="flex-1 h-10 skeleton rounded"></div>
                <div className="flex-1 h-10 skeleton rounded"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error State - Clean and helpful like Apple's error messages
  if (error) {
    return (
      <div className="text-center section-padding">
        <div className="text-6xl mb-6">⚠️</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-3">
          Something went wrong
        </h3>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          {error}
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="btn btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Empty State - Encouraging like Apple's empty states
  if (!products || products.length === 0) {
    return (
      <div className="text-center section-padding">
        <div className="text-8xl mb-6">🛍️</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-3">
          No products yet
        </h3>
        <p className="text-gray-600 max-w-md mx-auto">
          We're working on adding amazing products to our collection. 
          Check back soon for something special.
        </p>
      </div>
    );
  }

  // Products Grid - Responsive and elegant like Apple's product galleries
  return (
    <div className="grid-responsive">
      {products.map((product, index) => (
        <div
          key={product.id}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <ProductCard
            product={product}
            onAddToCart={onAddToCart}
            onViewDetails={onViewDetails}
          />
        </div>
      ))}
    </div>
  );
};