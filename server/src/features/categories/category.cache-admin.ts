/**
 * CATEGORY CACHE ADMIN - Endpoints de Administración de Cache
 * 
 * Endpoints para monitorear, gestionar y optimizar el cache de categorías.
 * Útil para debugging y mantenimiento del sistema.
 */

import { Request, Response, NextFunction } from 'express';
import { categoryCache } from './category.cache.js';
import { 
  getCacheStatus, 
  clearAllCache, 
  categoryInvalidation 
} from './category.cache-invalidation.js';
import { 
  getHttpCacheStats, 
  clearHttpCache,
  warmCategoriesCache 
} from '../../middlewares/cache.middleware.js';
import { getRedisStats, redisHealthCheck } from '../../config/redis.config.js';

// ============================================================================
// CACHE ADMIN CONTROLLER
// ============================================================================

export class CategoryCacheAdminController {

  /**
   * GET /api/admin/categories/cache/status
   * Obtener estado completo del cache
   */
  async getCacheStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const [
        redisHealth,
        redisStats,
        categoryInfo,
        httpStats,
      ] = await Promise.all([
        redisHealthCheck(),
        getRedisStats(),
        categoryCache.getCacheInfo(),
        getHttpCacheStats(),
      ]);

      res.json({
        success: true,
        data: {
          redis: {
            health: redisHealth,
            stats: redisStats,
          },
          categories: categoryInfo,
          http: httpStats,
          timestamp: new Date().toISOString(),
        },
        message: 'Cache status retrieved successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/admin/categories/cache/clear
   * Limpiar cache específico o completo
   */
  async clearCache(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type = 'all' } = req.body;
      let result: any = {};

      switch (type) {
        case 'categories':
          await categoryCache.invalidateAllCategories();
          result = { categories: 'cleared' };
          break;

        case 'http':
          const httpCleared = await clearHttpCache();
          result = { http: httpCleared };
          break;

        case 'lists':
          await categoryCache.invalidateCategoryLists();
          result = { lists: 'cleared' };
          break;

        case 'stats':
          await categoryCache.invalidateCategoryStats();
          result = { stats: 'cleared' };
          break;

        case 'all':
        default:
          const cleared = await clearAllCache();
          result = cleared;
          break;
      }

      res.json({
        success: true,
        data: result,
        message: `Cache cleared successfully (type: ${type})`,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/admin/categories/cache/warm
   * Pre-calentar cache con datos frecuentes
   */
  async warmCache(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Warm HTTP cache
      await warmCategoriesCache();

      // Warm category cache con categorías populares
      // Aquí podrías obtener las categorías más accedidas
      const popularCategories = await this.getPopularCategories();
      await categoryCache.warmCache(popularCategories);

      res.json({
        success: true,
        data: {
          warmed: popularCategories.length,
          timestamp: new Date().toISOString(),
        },
        message: 'Cache warmed successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/categories/cache/keys
   * Listar claves de cache existentes
   */
  async getCacheKeys(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { pattern = '*', limit = 100 } = req.query;
      
      // Obtener claves de Redis
      const redis = categoryCache['redis']; // Acceso privado para admin
      const keys = await redis.keys(`cat:${pattern}`);
      
      const limitedKeys = keys.slice(0, Number(limit));
      const keyDetails = await Promise.all(
        limitedKeys.map(async (key: string) => {
          const ttl = await redis.ttl(key);
          const type = await redis.type(key);
          return { key, ttl, type };
        })
      );

      res.json({
        success: true,
        data: {
          total: keys.length,
          showing: keyDetails.length,
          keys: keyDetails,
        },
        message: 'Cache keys retrieved successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/categories/cache/analytics
   * Analíticas de uso del cache
   */
  async getCacheAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const info = await categoryCache.getCacheInfo();
      const httpStats = await getHttpCacheStats();
      
      // Calcular métricas
      const totalKeys = info.totalKeys;
      const hitRatio = this.calculateHitRatio(); // Implementar si es necesario
      
      const analytics = {
        overview: {
          totalKeys,
          categoryKeys: info.categoryKeys,
          listKeys: info.listKeys,
          hierarchyKeys: info.hierarchyKeys,
          searchKeys: info.searchKeys,
        },
        http: {
          totalKeys: httpStats.totalKeys,
          categoriesKeys: httpStats.categoriesKeys,
          productsKeys: httpStats.productsKeys,
          otherKeys: httpStats.otherKeys,
        },
        performance: {
          estimatedHitRatio: hitRatio,
          memoryUsage: 'N/A', // Implementar si es necesario
        },
        recommendations: this.generateRecommendations(info, httpStats),
      };

      res.json({
        success: true,
        data: analytics,
        message: 'Cache analytics retrieved successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/admin/categories/cache/optimize
   * Optimizar cache eliminando claves expiradas
   */
  async optimizeCache(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cleaned = await categoryCache.cleanExpiredCache();
      
      res.json({
        success: true,
        data: {
          cleanedKeys: cleaned,
          timestamp: new Date().toISOString(),
        },
        message: 'Cache optimized successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================================================
  // MÉTODOS PRIVADOS
  // ==========================================================================

  /**
   * Obtener categorías populares para warming
   */
  private async getPopularCategories(): Promise<any[]> {
    try {
      // Implementar lógica para obtener categorías populares
      // Por ahora, devolver categorías raíz activas
      return [];
    } catch (error) {
      console.warn('Error getting popular categories:', error);
      return [];
    }
  }

  /**
   * Calcular ratio de hits del cache
   */
  private calculateHitRatio(): number {
    // Implementar si se necesita tracking de hits/misses
    return 0.85; // Placeholder
  }

  /**
   * Generar recomendaciones de optimización
   */
  private generateRecommendations(categoryInfo: any, httpInfo: any): string[] {
    const recommendations: string[] = [];

    if (categoryInfo.totalKeys > 1000) {
      recommendations.push('Consider increasing cache TTL for frequently accessed categories');
    }

    if (httpInfo.totalKeys > 500) {
      recommendations.push('HTTP cache is growing large, consider implementing cache size limits');
    }

    if (categoryInfo.searchKeys > 100) {
      recommendations.push('Many search results cached, consider shorter TTL for search cache');
    }

    if (recommendations.length === 0) {
      recommendations.push('Cache performance looks optimal');
    }

    return recommendations;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const categoryAdminController = new CategoryCacheAdminController();

// ============================================================================
// ROUTES HELPER
// ============================================================================

import { Router } from 'express';

/**
 * Crear rutas de administración de cache
 */
export function createCacheAdminRoutes(): Router {
  const router = Router();

  // Rutas de monitoreo
  router.get('/status', categoryAdminController.getCacheStatus.bind(categoryAdminController));
  router.get('/keys', categoryAdminController.getCacheKeys.bind(categoryAdminController));
  router.get('/analytics', categoryAdminController.getCacheAnalytics.bind(categoryAdminController));

  // Rutas de gestión
  router.post('/clear', categoryAdminController.clearCache.bind(categoryAdminController));
  router.post('/warm', categoryAdminController.warmCache.bind(categoryAdminController));
  router.post('/optimize', categoryAdminController.optimizeCache.bind(categoryAdminController));

  return router;
}

// ============================================================================
// MIDDLEWARE DE CACHE MONITORING
// ============================================================================

/**
 * Middleware para logging de operaciones de cache
 */
export function cacheMonitoringMiddleware() {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    // Interceptar respuesta para logging
    const originalSend = res.json;
    res.json = function(body: any) {
      const duration = Date.now() - startTime;
      const cacheHeader = res.get('X-Cache');
      
      if (cacheHeader) {
        console.log(`Cache ${cacheHeader}: ${req.method} ${req.originalUrl} (${duration}ms)`);
      }
      
      return originalSend.call(this, body);
    };

    next();
  };
}