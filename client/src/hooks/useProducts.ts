/**
 * USE PRODUCTS HOOK
 * 
 * PROPÓSITO:
 * - Hook personalizado para manejar el estado de productos
 * - Integración con la API de productos
 * - Manejo de loading, error y cache
 * - Funciones para filtrar y buscar productos
 * 
 * CASOS DE USO:
 * - HomePage: Cargar todos los productos
 * - SearchPage: Buscar productos
 * - CategoryPage: Productos por categoría
 * - ProductDetailPage: Cargar producto específico
 */

import { useState, useEffect, useCallback } from 'react';
import { productsApi, Product, ProductsFilters } from '../services/products.api';
import { getErrorMessage } from '../services/api';

interface UseProductsState {
  products: Product[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
}

interface UseProductsReturn extends UseProductsState {
  refetch: () => Promise<void>;
  searchProducts: (query: string) => Promise<void>;
  filterProducts: (filters: ProductsFilters) => Promise<void>;
  clearError: () => void;
}

export const useProducts = (initialFilters?: ProductsFilters): UseProductsReturn => {
  const [state, setState] = useState<UseProductsState>({
    products: [],
    loading: true,
    error: null,
    hasMore: true,
  });

  const [currentFilters, setCurrentFilters] = useState<ProductsFilters>(initialFilters || {});

  /**
   * FETCH PRODUCTS
   * 
   * Función principal para cargar productos
   */
  const fetchProducts = useCallback(async (filters: ProductsFilters = {}) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const products = await productsApi.getFiltered(filters);
      
      setState({
        products,
        loading: false,
        error: null,
        hasMore: false, // Para paginación futura
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: getErrorMessage(error),
      }));
    }
  }, []);

  /**
   * REFETCH
   * 
   * Recargar productos con los filtros actuales
   */
  const refetch = useCallback(async () => {
    await fetchProducts(currentFilters);
  }, [fetchProducts, currentFilters]);

  /**
   * SEARCH PRODUCTS
   * 
   * Buscar productos por término
   */
  const searchProducts = useCallback(async (query: string) => {
    const filters = { ...currentFilters, search: query };
    setCurrentFilters(filters);
    await fetchProducts(filters);
  }, [fetchProducts, currentFilters]);

  /**
   * FILTER PRODUCTS
   * 
   * Aplicar filtros a los productos
   */
  const filterProducts = useCallback(async (filters: ProductsFilters) => {
    setCurrentFilters(filters);
    await fetchProducts(filters);
  }, [fetchProducts]);

  /**
   * CLEAR ERROR
   * 
   * Limpiar el estado de error
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Cargar productos iniciales
  useEffect(() => {
    fetchProducts(currentFilters);
  }, []); // Solo al montar el componente

  return {
    ...state,
    refetch,
    searchProducts,
    filterProducts,
    clearError,
  };
};

/**
 * USE PRODUCT HOOK
 * 
 * Hook para cargar un producto específico por ID
 */
interface UseProductState {
  product: Product | null;
  loading: boolean;
  error: string | null;
}

interface UseProductReturn extends UseProductState {
  refetch: () => Promise<void>;
  clearError: () => void;
}

export const useProduct = (productId: string): UseProductReturn => {
  const [state, setState] = useState<UseProductState>({
    product: null,
    loading: true,
    error: null,
  });

  const fetchProduct = useCallback(async () => {
    if (!productId) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const product = await productsApi.getById(productId);
      setState({
        product,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: getErrorMessage(error),
      }));
    }
  }, [productId]);

  const refetch = useCallback(async () => {
    await fetchProduct();
  }, [fetchProduct]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  return {
    ...state,
    refetch,
    clearError,
  };
};