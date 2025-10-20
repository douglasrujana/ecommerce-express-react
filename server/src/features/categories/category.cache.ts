/**
 * CATEGORY CACHE SERVICE - Servicio de Cache para Categorías
 * 
 * Implementa caching inteligente para categorías con invalidación automática.
 * Optimiza consultas frecuentes y mejora el rendimiento de la API.
 */

import { getRedisClient, redisConfig, isRedisAvailable } from '../../config/redis.config.js';
import type { Category, CategoryWithChildren, CategoryHierarchy } from './category.types.js';
import type { CategoryFilters, PaginationOptions } from './category.interfaces.js';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface CacheOptions {
  ttl?: number;
  skipCache?: boolean;
}

interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  errors: number;
}

// ============================================================================
// CATEGORY CACHE SERVICE
// ============================================================================

export class CategoryCacheService {
  private redis = getRedisClient();
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
    errors: 0,
  };

  // --------------------------------------------------------------------------
  // CACHE KEYS GENERATION
  // --------------------------------------------------------------------------

  /**
   * Generar clave para categoría individual
   */
  private getCategoryKey(id: string): string {
    return `${redisConfig.keyPrefixes.categories}${id}`;
  }

  /**
   * Generar clave para categoría por slug
   */
  private getCategorySlugKey(slug: string): string {
    return `${redisConfig.keyPrefixes.categories}slug:${slug}`;
  }

  /**
   * Generar clave para lista de categorías
   */
  private getCategoryListKey(filters: CategoryFilters, pagination: PaginationOptions): string {
    const filterStr = JSON.stringify({
      ...filters,
      page: pagination.page,
      limit: pagination.limit,
      sortBy: pagination.sortBy,
      sortOrder: pagination.sortOrder,
    });
    
    const hash = this.hashString(filterStr);
    return `${redisConfig.keyPrefixes.categoryList}${hash}`;
  }

  /**
   * Generar clave para jerarquía de categorías
   */
  private getHierarchyKey(parentId?: string): string {
    const suffix = parentId ? `parent:${parentId}` : 'root';
    return `${redisConfig.keyPrefixes.categoryHierarchy}${suffix}`;
  }

  /**
   * Generar clave para búsqueda de categorías
   */
  private getSearchKey(query: string, filters: Partial<CategoryFilters>): string {
    const searchData = JSON.stringify({ query: query.toLowerCase(), ...filters });
    const hash = this.hashString(searchData);
    return `${redisConfig.keyPrefixes.categorySearch}${hash}`;
  }

  /**
   * Generar hash simple para claves
   */
  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  // --------------------------------------------------------------------------
  // CATEGORY CACHING
  // --------------------------------------------------------------------------

  /**
   * Obtener categoría por ID desde cache
   */
  async getCategory(id: string, options: CacheOptions = {}): Promise<Category | null> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return null;
    }

    try {
      const key = this.getCategoryKey(id);
      const cached = await this.redis.get(key);
      
      if (cached) {
        this.stats.hits++;
        return JSON.parse(cached) as Category;
      }
      
      this.stats.misses++;
      return null;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache get error:', error);
      return null;
    }
  }

  /**
   * Guardar categoría en cache
   */
  async setCategory(category: Category, options: CacheOptions = {}): Promise<void> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return;
    }

    try {
      const key = this.getCategoryKey(category.id);
      const slugKey = this.getCategorySlugKey(category.slug);
      const ttl = options.ttl || redisConfig.ttl.categories.single;
      
      const categoryData = JSON.stringify(category);
      
      // Guardar por ID y por slug
      await Promise.all([
        this.redis.setex(key, ttl, categoryData),
        this.redis.setex(slugKey, ttl, categoryData),
      ]);
      
      this.stats.sets++;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache set error:', error);
    }
  }

  /**
   * Obtener categoría por slug desde cache
   */
  async getCategoryBySlug(slug: string, options: CacheOptions = {}): Promise<Category | null> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return null;
    }

    try {
      const key = this.getCategorySlugKey(slug);
      const cached = await this.redis.get(key);
      
      if (cached) {
        this.stats.hits++;
        return JSON.parse(cached) as Category;
      }
      
      this.stats.misses++;
      return null;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache get by slug error:', error);
      return null;
    }
  }

  // --------------------------------------------------------------------------
  // CATEGORY LIST CACHING
  // --------------------------------------------------------------------------

  /**
   * Obtener lista de categorías desde cache
   */
  async getCategoryList(
    filters: CategoryFilters,
    pagination: PaginationOptions,
    options: CacheOptions = {}
  ): Promise<{ categories: Category[]; total: number } | null> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return null;
    }

    try {
      const key = this.getCategoryListKey(filters, pagination);
      const cached = await this.redis.get(key);
      
      if (cached) {
        this.stats.hits++;
        return JSON.parse(cached);
      }
      
      this.stats.misses++;
      return null;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache get list error:', error);
      return null;
    }
  }

  /**
   * Guardar lista de categorías en cache
   */
  async setCategoryList(
    filters: CategoryFilters,
    pagination: PaginationOptions,
    data: { categories: Category[]; total: number },
    options: CacheOptions = {}
  ): Promise<void> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return;
    }

    try {
      const key = this.getCategoryListKey(filters, pagination);
      const ttl = options.ttl || redisConfig.ttl.categories.list;
      
      await this.redis.setex(key, ttl, JSON.stringify(data));
      this.stats.sets++;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache set list error:', error);
    }
  }

  // --------------------------------------------------------------------------
  // HIERARCHY CACHING
  // --------------------------------------------------------------------------

  /**
   * Obtener jerarquía de categorías desde cache
   */
  async getHierarchy(parentId?: string, options: CacheOptions = {}): Promise<CategoryHierarchy[] | null> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return null;
    }

    try {
      const key = this.getHierarchyKey(parentId);
      const cached = await this.redis.get(key);
      
      if (cached) {
        this.stats.hits++;
        return JSON.parse(cached) as CategoryHierarchy[];
      }
      
      this.stats.misses++;
      return null;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache get hierarchy error:', error);
      return null;
    }
  }

  /**
   * Guardar jerarquía de categorías en cache
   */
  async setHierarchy(
    hierarchy: CategoryHierarchy[],
    parentId?: string,
    options: CacheOptions = {}
  ): Promise<void> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return;
    }

    try {
      const key = this.getHierarchyKey(parentId);
      const ttl = options.ttl || redisConfig.ttl.categories.hierarchy;
      
      await this.redis.setex(key, ttl, JSON.stringify(hierarchy));
      this.stats.sets++;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache set hierarchy error:', error);
    }
  }

  // --------------------------------------------------------------------------
  // SEARCH CACHING
  // --------------------------------------------------------------------------

  /**
   * Obtener resultados de búsqueda desde cache
   */
  async getSearchResults(
    query: string,
    filters: Partial<CategoryFilters>,
    options: CacheOptions = {}
  ): Promise<Category[] | null> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return null;
    }

    try {
      const key = this.getSearchKey(query, filters);
      const cached = await this.redis.get(key);
      
      if (cached) {
        this.stats.hits++;
        return JSON.parse(cached) as Category[];
      }
      
      this.stats.misses++;
      return null;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache get search error:', error);
      return null;
    }
  }

  /**
   * Guardar resultados de búsqueda en cache
   */
  async setSearchResults(
    query: string,
    filters: Partial<CategoryFilters>,
    results: Category[],
    options: CacheOptions = {}
  ): Promise<void> {
    if (options.skipCache || !(await isRedisAvailable())) {
      return;
    }

    try {
      const key = this.getSearchKey(query, filters);
      const ttl = options.ttl || redisConfig.ttl.categories.search;
      
      await this.redis.setex(key, ttl, JSON.stringify(results));
      this.stats.sets++;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache set search error:', error);
    }
  }

  // --------------------------------------------------------------------------
  // CACHE INVALIDATION
  // --------------------------------------------------------------------------

  /**
   * Invalidar cache de una categoría específica
   */
  async invalidateCategory(id: string, slug?: string): Promise<void> {
    if (!(await isRedisAvailable())) {
      return;
    }

    try {
      const keys = [this.getCategoryKey(id)];
      
      if (slug) {
        keys.push(this.getCategorySlugKey(slug));
      }
      
      await this.redis.del(...keys);
      this.stats.deletes++;
    } catch (error) {
      this.stats.errors++;
      console.error('Cache invalidate category error:', error);
    }
  }

  /**
   * Invalidar todas las listas de categorías
   */
  async invalidateCategoryLists(): Promise<void> {
    if (!(await isRedisAvailable())) {
      return;
    }

    try {
      const pattern = `${redisConfig.keyPrefixes.categoryList}*`;
      const keys = await this.redis.keys(pattern);
      
      if (keys.length > 0) {
        await this.redis.del(...keys);
        this.stats.deletes += keys.length;
      }
    } catch (error) {
      this.stats.errors++;
      console.error('Cache invalidate lists error:', error);
    }
  }

  /**
   * Invalidar jerarquías de categorías
   */
  async invalidateHierarchies(): Promise<void> {
    if (!(await isRedisAvailable())) {
      return;
    }

    try {
      const pattern = `${redisConfig.keyPrefixes.categoryHierarchy}*`;
      const keys = await this.redis.keys(pattern);
      
      if (keys.length > 0) {
        await this.redis.del(...keys);
        this.stats.deletes += keys.length;
      }
    } catch (error) {
      this.stats.errors++;
      console.error('Cache invalidate hierarchies error:', error);
    }
  }

  /**
   * Invalidar búsquedas de categorías
   */
  async invalidateSearches(): Promise<void> {
    if (!(await isRedisAvailable())) {
      return;
    }

    try {
      const pattern = `${redisConfig.keyPrefixes.categorySearch}*`;
      const keys = await this.redis.keys(pattern);
      
      if (keys.length > 0) {
        await this.redis.del(...keys);
        this.stats.deletes += keys.length;
      }
    } catch (error) {
      this.stats.errors++;
      console.error('Cache invalidate searches error:', error);
    }
  }

  /**
   * Invalidar todo el cache de categorías
   */
  async invalidateAll(): Promise<void> {
    if (!(await isRedisAvailable())) {
      return;
    }

    try {
      await Promise.all([
        this.invalidateCategoryLists(),
        this.invalidateHierarchies(),
        this.invalidateSearches(),
      ]);

      // Invalidar categorías individuales
      const categoryPattern = `${redisConfig.keyPrefixes.categories}*`;
      const categoryKeys = await this.redis.keys(categoryPattern);
      
      if (categoryKeys.length > 0) {
        await this.redis.del(...categoryKeys);
        this.stats.deletes += categoryKeys.length;
      }
    } catch (error) {
      this.stats.errors++;
      console.error('Cache invalidate all error:', error);
    }
  }

  // --------------------------------------------------------------------------
  // STATISTICS & MONITORING
  // --------------------------------------------------------------------------

  /**
   * Obtener estadísticas del cache
   */
  getStats(): CacheStats & { hitRate: number } {
    const total = this.stats.hits + this.stats.misses;
    const hitRate = total > 0 ? (this.stats.hits / total) * 100 : 0;
    
    return {
      ...this.stats,
      hitRate: Math.round(hitRate * 100) / 100,
    };
  }

  /**
   * Resetear estadísticas
   */
  resetStats(): void {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      errors: 0,
    };
  }

  /**
   * Obtener información del cache
   */
  async getCacheInfo(): Promise<{
    available: boolean;
    stats: CacheStats & { hitRate: number };
    keyCount: number;
  }> {
    const available = await isRedisAvailable();
    const stats = this.getStats();
    
    let keyCount = 0;
    if (available) {
      try {
        const pattern = `${redisConfig.keyPrefixes.categories}*`;
        const keys = await this.redis.keys(pattern);
        keyCount = keys.length;
      } catch (error) {
        console.error('Error getting key count:', error);
      }
    }
    
    return {
      available,
      stats,
      keyCount,
    };
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const categoryCacheService = new CategoryCacheService();