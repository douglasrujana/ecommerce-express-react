/**
 * ADVANCED RATE LIMITING MIDDLEWARE
 * 
 * Sistema de rate limiting más robusto con diferentes estrategias.
 * Incluye sliding window, token bucket y rate limiting por usuario.
 */

import { Request, Response, NextFunction } from 'express';

// ============================================================================
// INTERFACES
// ============================================================================

interface RateLimitConfig {
  windowMs: number;        // Ventana de tiempo en ms
  maxRequests: number;     // Máximo de requests por ventana
  message?: string;        // Mensaje personalizado
  skipSuccessfulRequests?: boolean; // No contar requests exitosos
  skipFailedRequests?: boolean;     // No contar requests fallidos
  keyGenerator?: (req: Request) => string; // Función para generar clave única
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
  requests: number[];      // Para sliding window
}

interface TokenBucketEntry {
  tokens: number;
  lastRefill: number;
}

// ============================================================================
// STORES
// ============================================================================

const rateLimitStore = new Map<string, RateLimitEntry>();
const tokenBucketStore = new Map<string, TokenBucketEntry>();

// ============================================================================
// RATE LIMITING STRATEGIES
// ============================================================================

/**
 * Fixed Window Rate Limiting
 * Ventana fija de tiempo con contador simple
 */
export const fixedWindowRateLimit = (config: RateLimitConfig) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = config.keyGenerator ? config.keyGenerator(req) : getDefaultKey(req);
    const now = Date.now();
    
    // Limpiar entradas expiradas
    cleanupExpiredEntries(now);
    
    const entry = rateLimitStore.get(key);
    
    if (!entry) {
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + config.windowMs,
        requests: [now],
      });
      return next();
    }
    
    if (now > entry.resetTime) {
      // Ventana expirada, resetear
      entry.count = 1;
      entry.resetTime = now + config.windowMs;
      entry.requests = [now];
      return next();
    }
    
    if (entry.count >= config.maxRequests) {
      return sendRateLimitResponse(res, config, entry.resetTime - now);
    }
    
    entry.count++;
    entry.requests.push(now);
    next();
  };
};

/**
 * Sliding Window Rate Limiting
 * Ventana deslizante más precisa
 */
export const slidingWindowRateLimit = (config: RateLimitConfig) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = config.keyGenerator ? config.keyGenerator(req) : getDefaultKey(req);
    const now = Date.now();
    const windowStart = now - config.windowMs;
    
    let entry = rateLimitStore.get(key);
    
    if (!entry) {
      entry = {
        count: 0,
        resetTime: now + config.windowMs,
        requests: [],
      };
      rateLimitStore.set(key, entry);
    }
    
    // Filtrar requests dentro de la ventana
    entry.requests = entry.requests.filter(time => time > windowStart);
    entry.count = entry.requests.length;
    
    if (entry.count >= config.maxRequests) {
      const oldestRequest = Math.min(...entry.requests);
      const retryAfter = oldestRequest + config.windowMs - now;
      return sendRateLimitResponse(res, config, retryAfter);
    }
    
    entry.requests.push(now);
    entry.count++;
    next();
  };
};

/**
 * Token Bucket Rate Limiting
 * Permite ráfagas controladas
 */
export const tokenBucketRateLimit = (maxTokens: number, refillRate: number, refillPeriod: number = 1000) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = getDefaultKey(req);
    const now = Date.now();
    
    let bucket = tokenBucketStore.get(key);
    
    if (!bucket) {
      bucket = {
        tokens: maxTokens - 1, // Consumir un token inmediatamente
        lastRefill: now,
      };
      tokenBucketStore.set(key, bucket);
      return next();
    }
    
    // Calcular tokens a agregar
    const timePassed = now - bucket.lastRefill;
    const tokensToAdd = Math.floor(timePassed / refillPeriod) * refillRate;
    
    if (tokensToAdd > 0) {
      bucket.tokens = Math.min(maxTokens, bucket.tokens + tokensToAdd);
      bucket.lastRefill = now;
    }
    
    if (bucket.tokens < 1) {
      const retryAfter = Math.ceil((refillPeriod - (timePassed % refillPeriod)) / 1000);
      return res.status(429).json({
        success: false,
        error: {
          message: 'Rate limit exceeded. Please try again later.',
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter,
        },
      });
    }
    
    bucket.tokens--;
    next();
  };
};

// ============================================================================
// USER-SPECIFIC RATE LIMITING
// ============================================================================

/**
 * Rate limiting por usuario autenticado
 */
export const userRateLimit = (config: RateLimitConfig) => {
  const userConfig = {
    ...config,
    keyGenerator: (req: Request) => {
      if (req.user?.id) {
        return `user:${req.user.id}`;
      }
      return getDefaultKey(req);
    },
  };
  
  return slidingWindowRateLimit(userConfig);
};

/**
 * Rate limiting diferenciado por rol
 */
export const roleBasedRateLimit = (configs: Record<string, RateLimitConfig>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role || 'anonymous';
    const config = configs[userRole] || configs['default'] || configs['anonymous'];
    
    if (!config) {
      return next();
    }
    
    return slidingWindowRateLimit(config)(req, res, next);
  };
};

// ============================================================================
// SPECIALIZED RATE LIMITERS
// ============================================================================

/**
 * Rate limiting para operaciones de escritura
 */
export const writeOperationRateLimit = slidingWindowRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  maxRequests: 50,
  message: 'Too many write operations. Please try again later.',
});

/**
 * Rate limiting para operaciones de lectura
 */
export const readOperationRateLimit = slidingWindowRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  maxRequests: 200,
  message: 'Too many read operations. Please try again later.',
});

/**
 * Rate limiting para autenticación
 */
export const authRateLimit = slidingWindowRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  maxRequests: 10,
  message: 'Too many authentication attempts. Please try again later.',
});

/**
 * Rate limiting para operaciones administrativas
 */
export const adminRateLimit = roleBasedRateLimit({
  admin: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 100,
  },
  user: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 20,
  },
  anonymous: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 5,
  },
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generar clave por defecto (IP + User Agent)
 */
function getDefaultKey(req: Request): string {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const userAgent = req.get('User-Agent') || 'unknown';
  return `${ip}:${Buffer.from(userAgent).toString('base64').slice(0, 10)}`;
}

/**
 * Enviar respuesta de rate limit
 */
function sendRateLimitResponse(res: Response, config: RateLimitConfig, retryAfter: number): void {
  const retryAfterSeconds = Math.ceil(retryAfter / 1000);
  
  res.status(429).json({
    success: false,
    error: {
      message: config.message || 'Too many requests. Please try again later.',
      code: 'RATE_LIMIT_EXCEEDED',
      retryAfter: retryAfterSeconds,
    },
  });
}

/**
 * Limpiar entradas expiradas
 */
function cleanupExpiredEntries(now: number): void {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
  
  // Limpiar token buckets inactivos (más de 1 hora)
  for (const [key, bucket] of tokenBucketStore.entries()) {
    if (now - bucket.lastRefill > 60 * 60 * 1000) {
      tokenBucketStore.delete(key);
    }
  }
}

// ============================================================================
// MONITORING AND STATS
// ============================================================================

/**
 * Obtener estadísticas de rate limiting
 */
export const getRateLimitStats = () => {
  return {
    activeEntries: rateLimitStore.size,
    activeBuckets: tokenBucketStore.size,
    entries: Array.from(rateLimitStore.entries()).map(([key, entry]) => ({
      key,
      count: entry.count,
      resetTime: new Date(entry.resetTime),
      requestsInWindow: entry.requests.length,
    })),
  };
};

/**
 * Limpiar todas las entradas (para testing)
 */
export const clearRateLimitStore = () => {
  rateLimitStore.clear();
  tokenBucketStore.clear();
};

/**
 * Middleware para exponer estadísticas de rate limiting
 */
export const rateLimitStatsMiddleware = (req: Request, res: Response): void => {
  res.json({
    success: true,
    data: getRateLimitStats(),
  });
};