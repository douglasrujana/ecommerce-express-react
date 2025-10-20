/**
 * CATEGORIES HOOK - Estado y Lógica de Categorías
 * 
 * Hook personalizado para manejar el estado de categorías.
 * Arquitectura desacoplada con cache inteligente y optimistic updates.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { categoriesApi } from '../services/categories.api';
import { useToast } from './useToast';
import type { 
  Category, 
  CategoryFilters, 
  CategoryFormData,
  CategoryListResponse 
} from '../types/category';

// ============================================================================
// TYPES
// ============================================================================

interface UseCategoriesOptions {
  initialFilters?: CategoryFilters;
  autoFetch?: boolean;
  cacheTime?: number;
}

interface UseCategoriesReturn {
  // Data
  categories: Category[];
  total: number;
  loading: boolean;
  error: string | null;
  
  // Filters & Pagination
  filters: CategoryFilters;
  setFilters: (filters: Partial<CategoryFilters>) => void;
  resetFilters: () => void;
  
  // Actions
  fetchCategories: () => Promise<void>;
  createCategory: (data: CategoryFormData) => Promise<Category | null>;
  updateCategory: (id: string, data: Partial<CategoryFormData>) => Promise<Category | null>;
  deleteCategory: (id: string) => Promise<boolean>;
  
  // Utilities
  refresh: () => Promise<void>;
  getCategory: (id: string) => Category | undefined;
  getCategoryBySlug: (slug: string) => Category | undefined;
}

// ============================================================================
// DEFAULT VALUES
// ============================================================================

const DEFAULT_FILTERS: CategoryFilters = {
  page: 1,
  limit: 10,
  search: '',
  isActive: undefined,
  parentId: undefined,
  sortBy: 'name',
  sortOrder: 'asc',
};

// ============================================================================
// CATEGORIES HOOK
// ============================================================================

export function useCategories(options: UseCategoriesOptions = {}): UseCategoriesReturn {
  const {
    initialFilters = DEFAULT_FILTERS,
    autoFetch = true,
    cacheTime = 5 * 60 * 1000, // 5 minutos
  } = options;

  const { showToast } = useToast();

  // ============================================================================
  // STATE
  // ============================================================================

  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<CategoryFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });
  const [lastFetch, setLastFetch] = useState<number>(0);

  // ============================================================================
  // MEMOIZED VALUES
  // ============================================================================

  const isStale = useMemo(() => {
    return Date.now() - lastFetch > cacheTime;
  }, [lastFetch, cacheTime]);

  // ============================================================================
  // FETCH CATEGORIES
  // ============================================================================

  const fetchCategories = useCallback(async () => {
    if (loading) return;

    try {
      setLoading(true);
      setError(null);

      const response = await categoriesApi.getCategories(filters);
      
      setCategories(response.categories);
      setTotal(response.total);
      setLastFetch(Date.now());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar categorías';
      setError(errorMessage);
      showToast({
        type: 'error',
        title: 'Error',
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, [filters, loading, showToast]);

  // ============================================================================
  // CREATE CATEGORY
  // ============================================================================

  const createCategory = useCallback(async (data: CategoryFormData): Promise<Category | null> => {
    try {
      setLoading(true);
      
      const newCategory = await categoriesApi.createCategory(data);
      
      // Optimistic update
      setCategories(prev => [newCategory, ...prev]);
      setTotal(prev => prev + 1);
      
      showToast({
        type: 'success',
        title: 'Categoría creada',
        message: `La categoría "${newCategory.name}" se creó exitosamente.`,
      });
      
      // Refresh para obtener datos actualizados
      await fetchCategories();
      
      return newCategory;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear categoría';
      setError(errorMessage);
      showToast({
        type: 'error',
        title: 'Error al crear',
        message: errorMessage,
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchCategories, showToast]);

  // ============================================================================
  // UPDATE CATEGORY
  // ============================================================================

  const updateCategory = useCallback(async (
    id: string, 
    data: Partial<CategoryFormData>
  ): Promise<Category | null> => {
    try {
      setLoading(true);
      
      const updatedCategory = await categoriesApi.updateCategory(id, data);
      
      // Optimistic update
      setCategories(prev => 
        prev.map(cat => cat.id === id ? updatedCategory : cat)
      );
      
      showToast({
        type: 'success',
        title: 'Categoría actualizada',
        message: `La categoría "${updatedCategory.name}" se actualizó exitosamente.`,
      });
      
      return updatedCategory;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar categoría';
      setError(errorMessage);
      showToast({
        type: 'error',
        title: 'Error al actualizar',
        message: errorMessage,
      });
      
      // Revert optimistic update
      await fetchCategories();
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchCategories, showToast]);

  // ============================================================================
  // DELETE CATEGORY
  // ============================================================================

  const deleteCategory = useCallback(async (id: string): Promise<boolean> => {
    const categoryToDelete = categories.find(cat => cat.id === id);
    
    try {
      setLoading(true);
      
      await categoriesApi.deleteCategory(id);
      
      // Optimistic update
      setCategories(prev => prev.filter(cat => cat.id !== id));
      setTotal(prev => prev - 1);
      
      showToast({
        type: 'success',
        title: 'Categoría eliminada',
        message: `La categoría "${categoryToDelete?.name}" se eliminó exitosamente.`,
      });
      
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar categoría';
      setError(errorMessage);
      showToast({
        type: 'error',
        title: 'Error al eliminar',
        message: errorMessage,
      });
      
      // Revert optimistic update
      await fetchCategories();
      return false;
    } finally {
      setLoading(false);
    }
  }, [categories, fetchCategories, showToast]);

  // ============================================================================
  // FILTER MANAGEMENT
  // ============================================================================

  const setFilters = useCallback((newFilters: Partial<CategoryFilters>) => {
    setFiltersState(prev => ({
      ...prev,
      ...newFilters,
      // Reset page when changing filters (except page itself)
      page: 'page' in newFilters ? newFilters.page! : 1,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
  }, []);

  // ============================================================================
  // UTILITIES
  // ============================================================================

  const refresh = useCallback(async () => {
    setLastFetch(0); // Force refresh
    await fetchCategories();
  }, [fetchCategories]);

  const getCategory = useCallback((id: string): Category | undefined => {
    return categories.find(cat => cat.id === id);
  }, [categories]);

  const getCategoryBySlug = useCallback((slug: string): Category | undefined => {
    return categories.find(cat => cat.slug === slug);
  }, [categories]);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  // Auto-fetch on mount and filter changes
  useEffect(() => {
    if (autoFetch) {
      fetchCategories();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetch, JSON.stringify(filters)]);

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    // Data
    categories,
    total,
    loading,
    error,
    
    // Filters & Pagination
    filters,
    setFilters,
    resetFilters,
    
    // Actions
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    
    // Utilities
    refresh,
    getCategory,
    getCategoryBySlug,
  };
}

// ============================================================================
// SPECIALIZED HOOKS
// ============================================================================

/**
 * Hook para categorías públicas (solo activas)
 */
export function usePublicCategories() {
  return useCategories({
    initialFilters: {
      ...DEFAULT_FILTERS,
      isActive: true,
    },
    autoFetch: true,
    cacheTime: 10 * 60 * 1000, // 10 minutos para datos públicos
  });
}

/**
 * Hook para jerarquía de categorías
 */
export function useCategoryHierarchy() {
  const [hierarchy, setHierarchy] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchHierarchy = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await categoriesApi.getCategoryHierarchy();
      setHierarchy(response);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar jerarquía';
      setError(errorMessage);
      showToast({
        type: 'error',
        title: 'Error',
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchHierarchy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    hierarchy,
    loading,
    error,
    refresh: fetchHierarchy,
  };
}

/**
 * Hook para una categoría específica
 */
export function useCategory(id: string) {
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchCategory = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      
      const response = await categoriesApi.getCategoryById(id);
      setCategory(response);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar categoría';
      setError(errorMessage);
      showToast({
        type: 'error',
        title: 'Error',
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchCategory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return {
    category,
    loading,
    error,
    refresh: fetchCategory,
  };
}