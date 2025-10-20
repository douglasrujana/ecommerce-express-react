/**
 * CATEGORY CACHE INVALIDATION - Invalidación Inteligente de Cache
 * 
 * Maneja la invalidación automática de cache después de operaciones de escritura.
 * Optimiza el rendimiento invalidando solo el cache necesario.
 */

import { categoryCacheService } from './category.cache.js';
import type { Category } from './category.types.js';

// ============================================================================
// CACHE INVALIDATION SERVICE
// ============================================================================

export class CategoryCacheInvalidationService {
  
  /**
   * Invalidar cache después de crear una categoría
   */
  async invalidateAfterCreate(category: Category): Promise<void> {
    try {
      await Promise.all([
        categoryCacheService.invalidateCategoryLists(),
        categoryCacheService.invalidateHierarchies(),
      ]);
    } catch (error) {
      console.warn('Error invalidating cache after create:', error);
    }
  }

  /**
   * Invalidar cache después de actualizar una categoría
   */
  async invalidateAfterUpdate(
    categoryId: string, 
    oldCategory: Category, 
    newCategory: Category
  ): Promise<void> {
    try {
      await Promise.all([
        categoryCacheService.invalidateCategory(categoryId, oldCategory.slug),
        categoryCacheService.invalidateCategoryLists(),
        categoryCacheService.invalidateHierarchies(),
      ]);
    } catch (error) {
      console.warn('Error invalidating cache after update:', error);
    }
  }

  /**
   * Invalidar cache después de eliminar una categoría
   */
  async invalidateAfterDelete(category: Category): Promise<void> {
    try {
      await Promise.all([
        categoryCacheService.invalidateCategory(category.id, category.slug),
        categoryCacheService.invalidateCategoryLists(),
        categoryCacheService.invalidateHierarchies(),
      ]);
    } catch (error) {
      console.warn('Error invalidating cache after delete:', error);
    }
  }

  /**
   * Invalidación completa (para operaciones masivas)
   */
  async invalidateAll(): Promise<void> {
    try {
      await categoryCacheService.invalidateAll();
    } catch (error) {
      console.warn('Error invalidating all cache:', error);
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const categoryInvalidation = new CategoryCacheInvalidationService();