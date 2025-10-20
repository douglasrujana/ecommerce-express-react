/**
 * PRODUCTS API SERVICE
 * 
 * PROPÓSITO:
 * - Funciones para interactuar con los endpoints de productos
 * - Tipado específico para productos
 * - Manejo de errores específicos de productos
 * 
 * CASOS DE USO:
 * - Obtener lista de productos
 * - Buscar productos
 * - Filtrar por categoría
 * - Obtener detalles de producto
 */

import { api, ApiResponse } from './api';

// Types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
  categoryId: string;
  category: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ProductsFilters {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'name' | 'price' | 'newest';
  sortOrder?: 'asc' | 'desc';
}

// API Functions
export const productsApi = {
  /**
   * GET ALL PRODUCTS
   * 
   * Obtiene todos los productos con sus categorías
   */
  getAll: async (): Promise<Product[]> => {
    const response = await api.get<Product[]>('/products');
    return response.data;
  },

  /**
   * GET PRODUCT BY ID
   * 
   * Obtiene un producto específico por su ID
   */
  getById: async (id: string): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },

  /**
   * SEARCH PRODUCTS
   * 
   * Busca productos por término de búsqueda
   */
  search: async (query: string): Promise<Product[]> => {
    const response = await api.get<Product[]>(`/products/search`, {
      params: { q: query }
    });
    return response.data;
  },

  /**
   * GET PRODUCTS BY CATEGORY
   * 
   * Obtiene productos filtrados por categoría
   */
  getByCategory: async (categoryId: string): Promise<Product[]> => {
    const response = await api.get<Product[]>(`/products/category/${categoryId}`);
    return response.data;
  },

  /**
   * GET FILTERED PRODUCTS
   * 
   * Obtiene productos con filtros aplicados
   * Nota: Esta función simula filtrado del lado cliente
   * En una implementación real, estos filtros se enviarían al servidor
   */
  getFiltered: async (filters: ProductsFilters): Promise<Product[]> => {
    let products: Product[];

    // Si hay búsqueda, usar search endpoint
    if (filters.search) {
      products = await productsApi.search(filters.search);
    }
    // Si hay filtro de categoría, usar category endpoint
    else if (filters.categoryId) {
      products = await productsApi.getByCategory(filters.categoryId);
    }
    // Si no, obtener todos
    else {
      products = await productsApi.getAll();
    }

    // Aplicar filtros del lado cliente
    let filteredProducts = products;

    // Filtro por precio
    if (filters.minPrice !== undefined) {
      filteredProducts = filteredProducts.filter(p => p.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      filteredProducts = filteredProducts.filter(p => p.price <= filters.maxPrice!);
    }

    // Ordenamiento
    if (filters.sortBy) {
      filteredProducts.sort((a, b) => {
        let comparison = 0;
        
        switch (filters.sortBy) {
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'price':
            comparison = a.price - b.price;
            break;
          case 'newest':
            comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            break;
        }

        return filters.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    return filteredProducts;
  },

  /**
   * CREATE PRODUCT (Admin only)
   * 
   * Crea un nuevo producto
   */
  create: async (productData: Omit<Product, 'id' | 'category' | 'createdAt' | 'updatedAt'>): Promise<Product> => {
    const response = await api.post<Product>('/products', productData);
    return response.data;
  },

  /**
   * UPDATE PRODUCT (Admin only)
   * 
   * Actualiza un producto existente
   */
  update: async (id: string, productData: Partial<Omit<Product, 'id' | 'category' | 'createdAt' | 'updatedAt'>>): Promise<Product> => {
    const response = await api.put<Product>(`/products/${id}`, productData);
    return response.data;
  },

  /**
   * DELETE PRODUCT (Admin only)
   * 
   * Elimina un producto
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  },
};