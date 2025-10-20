/**
 * CACHE MIDDLEWARE - Middleware de Cache HTTP
 * 
 * Middleware para manejar cache HTTP con Redis y headers de cache.
 * Optimiza respuestas frecuentes y reduce carga del servidor.
 */

import { Request, Response, NextFunction } from 'express';
import { getRedisClient, isRedisAvailable, redisConfig } from '../config/redis.config.js';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface CacheOptions {
  ttl?: number;
  keyGenerator?: (req: Request) => string;
  condition?: (req: Request, res: Response) => boolean;
  varyBy?: string[];
  skipCache?: boolean;
}

interface CacheHeaders {
  'Cache-Control'?: string;
  'ETag'?: string;
  'Last-Modified'?: string;
  'Expires'?: string;
}

// ============================================================================
// CACHE MIDDLEWARE
// ============================================================================

/**
 * Middleware de cache HTTP con Redis
 */
export function cacheMiddleware(options: CacheOptions = {}) {
  const {
    ttl = 300, // 5 minutos por defecto
    keyGenerator = defaultKeyGenerator,
    condition = () => true,
    varyBy = [],
    skipCache = false,
  } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    // Saltar cache si está deshabilitado o no está disponible
    if (skipCache || !(await isRedisAvailable())) {
      return next();
    }

    // Verificar condición de cache
    if (!condition(req, res)) {
      return next();
    }

    // Solo cachear métodos GET
    if (req.method !== 'GET') {
      return next();
    }

    try {
      const redis = getRedisClient();
      const cacheKey = keyGenerator(req);

      // Intentar obtener del cache
      const cachedData = await redis.get(cacheKey);
      
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        
        // Establecer headers de cache
        setCacheHeaders(res, {
          'Cache-Control': `public, max-age=${ttl}`,
          'X-Cache': 'HIT',
        });

        // Establecer headers Vary si se especifican
        if (varyBy.length > 0) {
          res.set('Vary', varyBy.join(', '));
        }

        // Devolver respuesta cacheada
        return res.status(parsed.status || 200).json(parsed.data);
      }

      // No hay cache, interceptar respuesta
      const originalSend = res.json;
      const originalStatus = res.status;
      let responseStatus = 200;

      // Interceptar status
      res.status = function(code: number) {
        responseStatus = code;
        return originalStatus.call(this, code);
      };

      // Interceptar json response
      res.json = function(data: any) {
        // Solo cachear respuestas exitosas
        if (responseStatus >= 200 && responseStatus < 300) {
          const cacheData = {
            status: responseStatus,
            data,
            timestamp: Date.now(),
          };

          // Guardar en cache de forma asíncrona
          redis.setex(cacheKey, ttl, JSON.stringify(cacheData)).catch(error => {
            console.error('Error saving to cache:', error);
          });

          // Establecer headers de cache
          setCacheHeaders(res, {
            'Cache-Control': `public, max-age=${ttl}`,
            'X-Cache': 'MISS',
          });

          // Establecer headers Vary si se especifican
          if (varyBy.length > 0) {
            res.set('Vary', varyBy.join(', '));
          }
        }

        return originalSend.call(this, data);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  };
}

/**
 * Middleware específico para categorías públicas
 */
export function categoryCacheMiddleware(customTtl?: number) {
  return cacheMiddleware({
    ttl: customTtl || redisConfig.ttl.categories.list,
    keyGenerator: (req) => {
      const baseKey = `${redisConfig.keyPrefixes.categories}public:${req.path}`;
      const queryString = new URLSearchParams(req.query as any).toString();
      return queryString ? `${baseKey}?${queryString}` : baseKey;
    },
    condition: (req) => {
      // Solo cachear endpoints públicos de categorías
      return req.path.startsWith('/api/categories') && !req.path.includes('/admin/');
    },
    varyBy: ['Accept', 'Accept-Language'],
  });
}

/**
 * Middleware para invalidar cache
 */
export function invalidateCacheMiddleware(patterns: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Ejecutar el handler original
    const originalSend = res.json;
    
    res.json = function(data: any) {
      // Si la respuesta es exitosa, invalidar cache
      if (res.statusCode >= 200 && res.statusCode < 300) {
        invalidateCachePatterns(patterns).catch(error => {
          console.error('Error invalidating cache:', error);
        });
      }
      
      return originalSend.call(this, data);
    };

    next();
  };
}

/**
 * Middleware para cache condicional con ETag
 */
export function conditionalCacheMiddleware(options: CacheOptions = {}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') {
      return next();
    }

    try {
      const redis = getRedisClient();
      const cacheKey = (options.keyGenerator || defaultKeyGenerator)(req);
      
      // Obtener ETag del cache
      const cachedETag = await redis.get(`${cacheKey}:etag`);
      
      if (cachedETag && req.headers['if-none-match'] === cachedETag) {
        // Cliente tiene versión actual
        return res.status(304).end();
      }

      // Interceptar respuesta para generar ETag
      const originalSend = res.json;
      
      res.json = function(data: any) {
        const etag = generateETag(data);
        
        // Guardar ETag en cache
        redis.setex(`${cacheKey}:etag`, options.ttl || 300, etag).catch(error => {
          console.error('Error saving ETag to cache:', error);
        });

        // Establecer headers
        res.set('ETag', etag);
        res.set('Cache-Control', 'private, must-revalidate');
        
        return originalSend.call(this, data);
      };

      next();
    } catch (error) {
      console.error('Conditional cache middleware error:', error);
      next();
    }
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generador de claves de cache por defecto
 */
function defaultKeyGenerator(req: Request): string {
  const baseKey = `http:${req.method}:${req.path}`;
  const queryString = new URLSearchParams(req.query as any).toString();
  return queryString ? `${baseKey}?${queryString}` : baseKey;
}

/**
 * Establecer headers de cache
 */
function setCacheHeaders(res: Response, headers: CacheHeaders): void {
  Object.entries(headers).forEach(([key, value]) => {
    if (value) {
      res.set(key, value);
    }
  });
}

/**
 * Generar ETag para datos
 */
function generateETag(data: any): string {
  const content = JSON.stringify(data);
  let hash = 0;
  
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return `"${Math.abs(hash).toString(36)}"`;
}

/**
 * Invalidar patrones de cache
 */
async function invalidateCachePatterns(patterns: string[]): Promise<void> {
  if (!(await isRedisAvailable())) {
    return;
  }

  try {
    const redis = getRedisClient();
    
    for (const pattern of patterns) {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
        console.log(`Invalidated ${keys.length} cache keys for pattern: ${pattern}`);
      }
    }
  } catch (error) {
    console.error('Error invalidating cache patterns:', error);
  }
}

// ============================================================================
// CACHE UTILITIES
// ============================================================================

/**
 * Limpiar todo el cache HTTP
 */
export async function clearHttpCache(): Promise<void> {
  if (!(await isRedisAvailable())) {
    return;
  }

  try {
    const redis = getRedisClient();
    const keys = await redis.keys('http:*');
    
    if (keys.length > 0) {
      await redis.del(...keys);
      console.log(`Cleared ${keys.length} HTTP cache entries`);
    }
  } catch (error) {
    console.error('Error clearing HTTP cache:', error);
  }
}

/**
 * Obtener estadísticas de cache HTTP
 */
export async function getHttpCacheStats(): Promise<{
  totalKeys: number;
  keysByPattern: Record<string, number>;
}> {
  if (!(await isRedisAvailable())) {
    return { totalKeys: 0, keysByPattern: {} };
  }

  try {
    const redis = getRedisClient();
    const allKeys = await redis.keys('http:*');
    
    const keysByPattern: Record<string, number> = {};
    
    // Agrupar por patrones
    allKeys.forEach(key => {
      const parts = key.split(':');
      if (parts.length >= 3) {
        const pattern = `${parts[0]}:${parts[1]}:${parts[2]}`;
        keysByPattern[pattern] = (keysByPattern[pattern] || 0) + 1;
      }
    });

    return {
      totalKeys: allKeys.length,
      keysByPattern,
    };
  } catch (error) {
    console.error('Error getting HTTP cache stats:', error);
    return { totalKeys: 0, keysByPattern: {} };
  }
}

/**
 * Middleware para headers de cache estáticos
 */
export function staticCacheHeaders(maxAge: number = 3600) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'GET') {
      res.set({
        'Cache-Control': `public, max-age=${maxAge}`,
        'Expires': new Date(Date.now() + maxAge * 1000).toUTCString(),
      });
    }
    next();
  };
}

/**
 * Middleware para deshabilitar cache
 */
export function noCacheHeaders() {
  return (req: Request, res: Response, next: NextFunction) => {
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Surrogate-Control': 'no-store',
    });
    next();
  };
}