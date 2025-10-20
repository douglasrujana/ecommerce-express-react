/**
 * CATEGORY CACHE CONTROLLER - Controlador de Cache de Categorías
 * 
 * Endpoints para monitorear y administrar el cache de categorías.
 * Útil para debugging y administración del sistema.
 */

import { Request, Response } from 'express';
import { categoryCacheService } from './category.cache.js';
import { getHttpCacheStats, clearHttpCache } from '../../middlewares/cache.middleware.js';
import { getRedisStats, redisHealthCheck } from '../../config/redis.config.js';

// ============================================================================
// CATEGORY CACHE CONTROLLER
// ============================================================================

export class CategoryCacheController {
  
  /**
   * GET /api/admin/categories/cache/stats
   * Obtener estadísticas del cache de categorías
   */
  async getCacheStats(req: Request, res: Response): Promise<void> {
    try {
      const [
        cacheInfo,
        httpCacheStats,
        redisStats,
        redisHealth,
      ] = await Promise.all([
        categoryCacheService.getCacheInfo(),
        getHttpCacheStats(),
        getRedisStats(),
        redisHealthCheck(),
      ]);

      res.json({
        success: true,
        data: {
          categoryCache: cacheInfo,
          httpCache: httpCacheStats,
          redis: {
            ...redisStats,
            health: redisHealth,
          },
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('Error getting cache stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get cache statistics',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * POST /api/admin/categories/cache/clear
   * Limpiar cache de categorías
   */
  async clearCache(req: Request, res: Response): Promise<void> {
    try {
      const { type = 'all' } = req.body;

      switch (type) {
        case 'categories':
          await categoryCacheService.invalidateAll();
          break;
        
        case 'http':
          await clearHttpCache();
          break;
        
        case 'lists':
          await categoryCacheService.invalidateCategoryLists();
          break;
        
        case 'hierarchies':
          await categoryCacheService.invalidateHierarchies();
          break;
        
        case 'searches':
          await categoryCacheService.invalidateSearches();
          break;
        
        case 'all':
        default:
          await Promise.all([
            categoryCacheService.invalidateAll(),
            clearHttpCache(),
          ]);
          break;
      }

      res.json({
        success: true,
        message: `Cache cleared successfully (type: ${type})`,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error clearing cache:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to clear cache',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * POST /api/admin/categories/cache/warm
   * Precalentar cache con datos frecuentes
   */
  async warmCache(req: Request, res: Response): Promise<void> {
    try {
      // Aquí podrías implementar lógica para precalentar el cache
      // Por ejemplo, cargar las categorías más populares
      
      res.json({
        success: true,
        message: 'Cache warming initiated',
        note: 'Cache will be populated as requests are made',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error warming cache:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to warm cache',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/admin/categories/cache/health
   * Verificar salud del sistema de cache
   */
  async getCacheHealth(req: Request, res: Response): Promise<void> {
    try {
      const health = await redisHealthCheck();
      const cacheInfo = await categoryCacheService.getCacheInfo();
      
      const isHealthy = health.status === 'healthy' && cacheInfo.available;
      
      res.status(isHealthy ? 200 : 503).json({
        success: isHealthy,
        status: isHealthy ? 'healthy' : 'unhealthy',
        data: {
          redis: health,
          cache: {
            available: cacheInfo.available,
            hitRate: cacheInfo.stats.hitRate,
            keyCount: cacheInfo.keyCount,
          },
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error checking cache health:', error);
      res.status(503).json({
        success: false,
        status: 'unhealthy',
        error: 'Failed to check cache health',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * GET /api/admin/categories/cache/keys
   * Listar claves de cache (para debugging)
   */
  async getCacheKeys(req: Request, res: Response): Promise<void> {
    try {
      const { pattern = '*', limit = 100 } = req.query;
      
      // Esta funcionalidad debería usarse con cuidado en producción
      if (process.env.NODE_ENV === 'production' && !req.query.force) {
        return res.status(403).json({
          success: false,
          error: 'Cache key listing is disabled in production',
          hint: 'Use ?force=true to override (not recommended)',
        });
      }

      res.json({
        success: true,
        message: 'Cache key listing not implemented for security',
        note: 'Use Redis CLI or monitoring tools for key inspection',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error getting cache keys:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get cache keys',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const categoryCacheController = new CategoryCacheController();