/**
 * CATEGORIES API SERVICE - Cliente HTTP para Categorías
 * 
 * Servicio desacoplado para comunicación con la API de categorías.
 * Manejo de errores elegante y cache inteligente.
 */

import axios, { AxiosResponse } from 'axios';
import type {
  Category,
  CategoryListResponse,
  CategoryFormData,
  CategoryFilters,
  CategoryTree,
  CategoryStatsResponse,
  MoveCategoryData,
} from '../types/category';

// ============================================================================
// API CLIENT CONFIGURATION
// ============================================================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor para autenticación
apiClient.interceptors.request.use(
  (config) => {
    // Agregar token de autenticación si existe
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor para manejo de errores
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Manejo elegante de errores
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    
    // Extraer mensaje de error del backend
    const message = error.response?.data?.message || 
                   error.response?.data?.error || 
                   error.message || 
                   'Error de conexión';
    
    return Promise.reject(new Error(message));
  }
);

// ============================================================================
// CATEGORIES API SERVICE
// ============================================================================

export const categoriesApi = {
  // ============================================================================
  // PUBLIC ENDPOINTS
  // ============================================================================

  /**
   * Obtener categorías públicas (solo activas)
   */
  async getPublicCategories(filters: Partial<CategoryFilters> = {}): Promise<CategoryListResponse> {
    const params = new URLSearchParams();
    
    // Solo incluir parámetros con valores
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });

    const response: AxiosResponse<CategoryListResponse> = await apiClient.get(
      `/categories?${params.toString()}`
    );
    
    return response.data;
  },

  /**
   * Obtener categoría pública por slug
   */
  async getPublicCategoryBySlug(slug: string): Promise<Category> {
    const response: AxiosResponse<Category> = await apiClient.get(`/categories/${slug}`);
    return response.data;
  },

  /**
   * Obtener jerarquía pública de categorías
   */
  async getPublicHierarchy(): Promise<CategoryTree[]> {
    const response: AxiosResponse<CategoryTree[]> = await apiClient.get('/categories/hierarchy');
    return response.data;
  },

  // ============================================================================
  // ADMIN ENDPOINTS
  // ============================================================================

  /**
   * Obtener todas las categorías (admin)
   */
  async getCategories(filters: CategoryFilters): Promise<CategoryListResponse> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });

    const response: AxiosResponse<CategoryListResponse> = await apiClient.get(
      `/admin/categories?${params.toString()}`
    );
    
    return response.data;
  },

  /**
   * Obtener categoría por ID
   */
  async getCategoryById(id: string): Promise<Category> {
    const response: AxiosResponse<Category> = await apiClient.get(`/admin/categories/${id}`);
    return response.data;
  },

  /**
   * Crear nueva categoría
   */
  async createCategory(data: CategoryFormData): Promise<Category> {
    const response: AxiosResponse<Category> = await apiClient.post('/admin/categories', data);
    return response.data;
  },

  /**
   * Actualizar categoría existente
   */
  async updateCategory(id: string, data: Partial<CategoryFormData>): Promise<Category> {
    const response: AxiosResponse<Category> = await apiClient.put(`/admin/categories/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar categoría
   */
  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/admin/categories/${id}`);
  },

  /**
   * Obtener jerarquía completa de categorías (admin)
   */
  async getCategoryHierarchy(): Promise<CategoryTree[]> {
    const response: AxiosResponse<CategoryTree[]> = await apiClient.get('/admin/categories/hierarchy');
    return response.data;
  },

  /**
   * Obtener estadísticas de categorías
   */
  async getCategoryStats(): Promise<CategoryStatsResponse> {
    const response: AxiosResponse<CategoryStatsResponse> = await apiClient.get('/admin/categories/stats');
    return response.data;
  },

  /**
   * Mover categoría en la jerarquía
   */
  async moveCategory(data: MoveCategoryData): Promise<Category> {
    const { categoryId, ...moveData } = data;
    const response: AxiosResponse<Category> = await apiClient.put(
      `/admin/categories/${categoryId}/move`, 
      moveData
    );
    return response.data;
  },

  /**
   * Obtener ruta de categoría (breadcrumb)
   */
  async getCategoryPath(id: string): Promise<Category[]> {
    const response: AxiosResponse<Category[]> = await apiClient.get(`/admin/categories/${id}/path`);
    return response.data;
  },

  /**
   * Generar slug único
   */
  async generateSlug(name: string): Promise<{ slug: string }> {
    const response: AxiosResponse<{ slug: string }> = await apiClient.post(
      '/admin/categories/generate-slug',
      { name }
    );
    return response.data;
  },

  /**
   * Validar jerarquía de categorías
   */
  async validateHierarchy(): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    const response = await apiClient.post('/admin/categories/validate-hierarchy');
    return response.data;
  },

  // ============================================================================
  // BULK OPERATIONS
  // ============================================================================

  /**
   * Operaciones en lote
   */
  async bulkUpdateCategories(
    categoryIds: string[], 
    updates: Partial<CategoryFormData>
  ): Promise<Category[]> {
    const response: AxiosResponse<Category[]> = await apiClient.put('/admin/categories/bulk', {
      categoryIds,
      updates,
    });
    return response.data;
  },

  /**
   * Eliminar múltiples categorías
   */
  async bulkDeleteCategories(categoryIds: string[]): Promise<void> {
    await apiClient.delete('/admin/categories/bulk', {
      data: { categoryIds }
    });
  },

  /**
   * Reordenar categorías
   */
  async reorderCategories(orders: Array<{ id: string; sortOrder: number }>): Promise<void> {
    await apiClient.put('/admin/categories/reorder', { orders });
  },

  // ============================================================================
  // CACHE MANAGEMENT
  // ============================================================================

  /**
   * Obtener estadísticas del cache
   */
  async getCacheStats(): Promise<{
    categoryCache: any;
    httpCache: any;
    redis: any;
  }> {
    const response = await apiClient.get('/admin/categories/cache/stats');
    return response.data;
  },

  /**
   * Limpiar cache
   */
  async clearCache(type: 'all' | 'categories' | 'http' | 'lists' | 'hierarchies' = 'all'): Promise<void> {
    await apiClient.post('/admin/categories/cache/clear', { type });
  },

  /**
   * Verificar salud del cache
   */
  async getCacheHealth(): Promise<{
    status: 'healthy' | 'unhealthy';
    redis: any;
    cache: any;
  }> {
    const response = await apiClient.get('/admin/categories/cache/health');
    return response.data;
  },

  // ============================================================================
  // SEARCH & FILTERS
  // ============================================================================

  /**
   * Buscar categorías
   */
  async searchCategories(query: string, filters: Partial<CategoryFilters> = {}): Promise<CategoryListResponse> {
    const searchFilters = {
      ...filters,
      search: query,
      page: 1, // Reset page for new search
    };
    
    return this.getCategories(searchFilters as CategoryFilters);
  },

  /**
   * Obtener sugerencias de búsqueda
   */
  async getSearchSuggestions(query: string): Promise<string[]> {
    const response: AxiosResponse<{ suggestions: string[] }> = await apiClient.get(
      `/admin/categories/search/suggestions?q=${encodeURIComponent(query)}`
    );
    return response.data.suggestions;
  },

  // ============================================================================
  // EXPORT & IMPORT
  // ============================================================================

  /**
   * Exportar categorías
   */
  async exportCategories(format: 'csv' | 'json' | 'xlsx' = 'csv'): Promise<Blob> {
    const response = await apiClient.get(`/admin/categories/export?format=${format}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Importar categorías
   */
  async importCategories(file: File): Promise<{
    success: number;
    failed: number;
    errors: Array<{ row: number; error: string }>;
  }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/admin/categories/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Construir URL de imagen de categoría
 */
export function getCategoryImageUrl(category: Category): string | null {
  if (!category.image) return null;
  
  // Si ya es una URL completa, devolverla tal como está
  if (category.image.startsWith('http')) {
    return category.image;
  }
  
  // Construir URL relativa al servidor
  return `${API_BASE_URL}/uploads/categories/${category.image}`;
}

/**
 * Construir URL de categoría pública
 */
export function getCategoryUrl(category: Category): string {
  return `/categories/${category.slug}`;
}

/**
 * Construir breadcrumb de categoría
 */
export function buildCategoryBreadcrumb(path: Category[]): Array<{
  name: string;
  url: string;
}> {
  return path.map(category => ({
    name: category.name,
    url: getCategoryUrl(category),
  }));
}