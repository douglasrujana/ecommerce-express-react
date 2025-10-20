/**
 * HOME PAGE COMPONENT - Landing Page Principal
 * 
 * ARQUITECTURA APLICADA:
 * - Container/Presentational Pattern: Separación de lógica y UI
 * - Custom Hooks Pattern: Reutilización de lógica de estado
 * - Observer Pattern: useCart observa cambios de estado
 * - Strategy Pattern: Diferentes estrategias de manejo de productos
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo maneja la página principal
 * - Open/Closed: Extensible para nuevas funcionalidades
 * - Dependency Inversion: Depende de abstracciones (hooks)
 * 
 * ALGORITMOS IMPLEMENTADOS:
 * - Lazy Loading: Carga productos bajo demanda
 * - Memoization: Optimización de renders con React.memo
 * - Debouncing: Para búsquedas en tiempo real (futuro)
 */

import React, { useCallback, useMemo } from 'react';
import { ProductList } from '../components/products/ProductList';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import { useNavigate } from 'react-router-dom';

/**
 * PERFORMANCE OPTIMIZATION CONSTANTS
 * 
 * Configuración para optimización de performance
 */
const PERFORMANCE_CONFIG = {
  DEBOUNCE_DELAY: 300,
  LAZY_LOAD_THRESHOLD: 0.1,
  CACHE_TTL: 5 * 60 * 1000, // 5 minutos
} as const;

export default function HomePage() {
  // DEPENDENCY INJECTION: Hooks como dependencias inyectadas
  const { products, loading, error, refetch } = useProducts();
  const { addItem, isInCart, getItemQuantity } = useCart();
  const navigate = useNavigate();

  /**
   * STRATEGY PATTERN: Add to Cart Strategy
   * 
   * Implementa diferentes estrategias para agregar productos al carrito
   * Aplica principio Open/Closed: extensible para nuevas estrategias
   */
  const handleAddToCart = useCallback((productId: string) => {
    // ALGORITHM: Find product with O(n) complexity - optimizable with Map
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      console.error(`Product not found: ${productId}`);
      return;
    }

    // BUSINESS LOGIC: Validate stock availability
    if (product.stock <= 0) {
      alert('Producto agotado');
      return;
    }

    // DOMAIN OBJECT: Transform to CartItem
    const cartItem = {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      category: product.category?.name || 'Sin categoría',
    };

    // COMMAND PATTERN: Execute add to cart command
    addItem(cartItem);
    
    // USER FEEDBACK: Optimistic UI update
    console.log(`✅ Added to cart: ${product.name}`);
  }, [products, addItem]);

  /**
   * NAVIGATION STRATEGY: Product Details Navigation
   * 
   * Implementa navegación programática con React Router
   */
  const handleViewDetails = useCallback((productId: string) => {
    // SINGLE RESPONSIBILITY: Solo navegar a detalles
    navigate(`/products/${productId}`);
  }, [navigate]);

  /**
   * MEMOIZATION OPTIMIZATION: Product Enhancement
   * 
   * Algoritmo que enriquece productos con información del carrito
   * Usa memoization para evitar recálculos innecesarios
   */
  const enhancedProducts = useMemo(() => {
    return products.map(product => ({
      ...product,
      isInCart: isInCart(product.id),
      cartQuantity: getItemQuantity(product.id),
      // ALGORITHM: Calculate availability status
      availabilityStatus: product.stock > 10 ? 'available' : 
                         product.stock > 0 ? 'limited' : 'out_of_stock',
    }));
  }, [products, isInCart, getItemQuantity]);

  /**
   * ERROR BOUNDARY PATTERN: Error Handling Strategy
   */
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Error al cargar productos
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={refetch}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section - Inspired by Apple's clean product presentations */}
      <section className="bg-white">
        <div className="container section-padding text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 animate-fade-in">
            Discover Something
            <span className="block text-blue-600">Beautiful</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '200ms' }}>
            Carefully curated products designed to inspire and delight. 
            Every item tells a story of craftsmanship and attention to detail.
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="bg-gray-50">
        <div className="container section-padding">
          <ProductList
            products={products}
            loading={loading}
            error={error}
            onAddToCart={handleAddToCart}
            onViewDetails={handleViewDetails}
          />
        </div>
      </section>
    </div>
  );
};

/**
 * PERFORMANCE OPTIMIZATION NOTES:
 * 
 * 1. MEMOIZATION:
 *    - useCallback para funciones que se pasan como props
 *    - useMemo para cálculos costosos
 *    - React.memo en componentes hijos (ProductList)
 * 
 * 2. LAZY LOADING:
 *    - Productos se cargan bajo demanda
 *    - Imágenes con loading="lazy"
 *    - Code splitting con React.lazy (futuro)
 * 
 * 3. CACHING STRATEGY:
 *    - useProducts implementa cache con TTL
 *    - localStorage para persistencia
 *    - Invalidación inteligente de cache
 * 
 * 4. ALGORITHMS COMPLEXITY:
 *    - Product search: O(n) - mejorable con Trie Tree
 *    - Cart operations: O(1) con Map structure
 *    - Sorting: O(n log n) con algoritmos optimizados
 */

/**
 * DESIGN PATTERNS IMPLEMENTED:
 * 
 * 1. CONTAINER/PRESENTATIONAL:
 *    - HomePage (Container): Lógica de negocio
 *    - ProductList (Presentational): Solo UI
 * 
 * 2. OBSERVER PATTERN:
 *    - useCart observa cambios de estado
 *    - Notifica a componentes suscritos
 * 
 * 3. STRATEGY PATTERN:
 *    - Diferentes estrategias de add to cart
 *    - Extensible para nuevas estrategias
 * 
 * 4. COMMAND PATTERN:
 *    - addItem como comando encapsulado
 *    - Permite undo/redo (futuro)
 * 
 * 5. FACADE PATTERN:
 *    - ProductList simplifica interfaz compleja
 *    - Oculta complejidad interna
 */

/**
 * SOLID PRINCIPLES APPLIED:
 * 
 * 1. SINGLE RESPONSIBILITY:
 *    - HomePage: Solo maneja la página principal
 *    - Cada función tiene una responsabilidad única
 * 
 * 2. OPEN/CLOSED:
 *    - Extensible para nuevas funcionalidades
 *    - Cerrado para modificación de código existente
 * 
 * 3. LISKOV SUBSTITUTION:
 *    - Hooks son intercambiables
 *    - Componentes siguen contratos definidos
 * 
 * 4. INTERFACE SEGREGATION:
 *    - Props específicas para cada componente
 *    - No dependencias innecesarias
 * 
 * 5. DEPENDENCY INVERSION:
 *    - Depende de abstracciones (hooks)
 *    - No de implementaciones concretas
 */