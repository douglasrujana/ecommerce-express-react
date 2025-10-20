/**
 * CATEGORY CACHE CONFIGURATION - Configuración Centralizada de Cache
 * 
 * Configuración completa y centralizada para el sistema de cache de categorías.
 * Incluye TTLs, estrategias de invalidación y configuraciones por ambiente.
 */

// ============================================================================
// CACHE CONFIGURATION
// ============================================================================

export const categoryCacheConfig = {
  // TTL por tipo de operación (en segundos)
  ttl: {
    // Cache de datos
    category: {
      single: 10 * 60,        // 10 minutos - categoría individual
      list: 5 * 60,           // 5 minutos - listas de categorías
      hierarchy: 15 * 60,     // 15 minutos - jerarquía completa
      search: 2 * 60,         // 2 minutos - resultados de búsqueda
      stats: 30 * 60,         // 30 minutos - estadísticas
      children: 10 * 60,      // 10 minutos - hijos de categoría
    },
    
    // Cache HTTP
    http: {
      publicList: 5 * 60,     // 5 minutos - listas públicas
      publicDetail: 10 * 60,  // 10 minutos - detalle público
      hierarchy: 15 * 60,     // 15 minutos - jerarquía pública
      products: 3 * 60,       // 3 minutos - productos de categoría
    },
  },

  // Prefijos de claves organizados
  keys: {
    // Cache de datos
    category: 'cat:',
    categorySlug: 'cat:slug:',
    categoryList: 'cat:list:',
    categoryHierarchy: 'cat:hierarchy:',
    categoryChildren: 'cat:children:',
    categorySearch: 'cat:search:',
    categoryStats: 'cat:stats',
    
    // Cache HTTP
    httpList: 'http:categories:list:',
    httpDetail: 'http:categories:detail:',
    httpHierarchy: 'http:categories:hierarchy:',
    httpProducts: 'http:categories:products:',
  },

  // Estrategias de invalidación
  invalidation: {
    // Invalidación automática después de escritura
    autoInvalidate: true,
    
    // Invalidación en cascada (afectar cache relacionado)
    cascadeInvalidation: true,
    
    // Invalidación diferida (no bloquear respuesta)
    deferredInvalidation: true,
    
    // Patrones de invalidación por operación
    patterns: {
      create: [
        'cat:list:*',
        'cat:hierarchy:*',
        'cat:stats',
        'http:categories:list:*',
        'http:categories:hierarchy:*',
      ],
      update: [
        'cat:list:*',
        'cat:hierarchy:*',
        'cat:stats',
        'http:categories:*',
      ],
      delete: [
        'cat:*',
        'http:categories:*',
      ],
      move: [
        'cat:*',
        'http:categories:*',
      ],
    },
  },

  // Configuración de warming
  warming: {
    // Activar warming automático
    enabled: true,
    
    // Warming al iniciar la aplicación
    onStartup: true,
    
    // Warming periódico
    periodic: {
      enabled: false,
      interval: 60 * 60 * 1000, // 1 hora
    },
    
    // Categorías a pre-cargar
    preload: {
      rootCategories: true,
      popularCategories: true,
      recentlyUpdated: false,
    },
  },

  // Configuración por ambiente
  environment: {
    development: {
      ttl: {
        // TTLs más cortos en desarrollo
        category: { single: 2 * 60, list: 1 * 60, hierarchy: 3 * 60 },
        http: { publicList: 1 * 60, publicDetail: 2 * 60 },
      },
      warming: { enabled: false },
      monitoring: { verbose: true },
    },
    
    production: {
      ttl: {
        // TTLs más largos en producción
        category: { single: 30 * 60, list: 15 * 60, hierarchy: 45 * 60 },
        http: { publicList: 15 * 60, publicDetail: 30 * 60 },
      },
      warming: { enabled: true },
      monitoring: { verbose: false },
    },
    
    test: {
      ttl: {
        // TTLs muy cortos para testing
        category: { single: 10, list: 5, hierarchy: 15 },
        http: { publicList: 5, publicDetail: 10 },
      },
      warming: { enabled: false },
      monitoring: { verbose: false },
    },
  },

  // Configuración de monitoreo
  monitoring: {
    // Logging de operaciones de cache
    logOperations: true,
    
    // Métricas de performance
    trackMetrics: true,
    
    // Alertas por performance
    alerts: {
      highMemoryUsage: 0.8,     // 80% de uso de memoria
      lowHitRatio: 0.7,         // 70% de hit ratio
      slowOperations: 1000,     // 1 segundo
    },
    
    // Estadísticas a trackear
    metrics: [
      'hit_ratio',
      'memory_usage',
      'operation_time',
      'key_count',
      'invalidation_count',
    ],
  },

  // Configuración de optimización
  optimization: {
    // Limpieza automática de cache expirado
    autoCleanup: {
      enabled: true,
      interval: 30 * 60 * 1000, // 30 minutos
    },
    
    // Compresión de datos grandes
    compression: {
      enabled: true,
      threshold: 1024, // 1KB
    },
    
    // Límites de cache
    limits: {
      maxKeys: 10000,
      maxMemory: '100MB',
      maxKeySize: '1MB',
    },
  },
};

// ============================================================================
// CONFIGURACIÓN DINÁMICA POR AMBIENTE
// ============================================================================

/**
 * Obtener configuración según el ambiente actual
 */
export function getCacheConfig() {
  const env = process.env.NODE_ENV || 'development';
  const baseConfig = categoryCacheConfig;
  const envConfig = baseConfig.environment[env as keyof typeof baseConfig.environment] || baseConfig.environment.development;
  
  return {
    ...baseConfig,
    ...envConfig,
    // Merge TTLs
    ttl: {
      ...baseConfig.ttl,
      ...envConfig.ttl,
      category: {
        ...baseConfig.ttl.category,
        ...envConfig.ttl?.category,
      },
      http: {
        ...baseConfig.ttl.http,
        ...envConfig.ttl?.http,
      },
    },
  };
}

// ============================================================================
// UTILIDADES DE CONFIGURACIÓN
// ============================================================================

/**
 * Obtener TTL para un tipo específico de cache
 */
export function getCacheTTL(type: string, subtype?: string): number {
  const config = getCacheConfig();
  
  if (subtype) {
    return config.ttl[type as keyof typeof config.ttl]?.[subtype as any] || 300; // 5 min default
  }
  
  return config.ttl[type as keyof typeof config.ttl] as number || 300;
}

/**
 * Obtener prefijo de clave para un tipo de cache
 */
export function getCacheKeyPrefix(type: string): string {
  const config = getCacheConfig();
  return config.keys[type as keyof typeof config.keys] || 'cache:';
}

/**
 * Obtener patrones de invalidación para una operación
 */
export function getInvalidationPatterns(operation: string): string[] {
  const config = getCacheConfig();
  return config.invalidation.patterns[operation as keyof typeof config.invalidation.patterns] || [];
}

/**
 * Verificar si una característica está habilitada
 */
export function isFeatureEnabled(feature: string, subfeature?: string): boolean {
  const config = getCacheConfig();
  
  if (subfeature) {
    return config[feature as keyof typeof config]?.[subfeature as any]?.enabled ?? false;
  }
  
  return config[feature as keyof typeof config]?.enabled ?? false;
}

// ============================================================================
// VALIDACIÓN DE CONFIGURACIÓN
// ============================================================================

/**
 * Validar configuración de cache
 */
export function validateCacheConfig(): { valid: boolean; errors: string[] } {
  const config = getCacheConfig();
  const errors: string[] = [];

  // Validar TTLs
  Object.entries(config.ttl).forEach(([type, ttls]) => {
    if (typeof ttls === 'object') {
      Object.entries(ttls).forEach(([subtype, ttl]) => {
        if (typeof ttl !== 'number' || ttl <= 0) {
          errors.push(`Invalid TTL for ${type}.${subtype}: ${ttl}`);
        }
      });
    }
  });

  // Validar prefijos
  Object.entries(config.keys).forEach(([type, prefix]) => {
    if (typeof prefix !== 'string' || prefix.length === 0) {
      errors.push(`Invalid key prefix for ${type}: ${prefix}`);
    }
  });

  // Validar límites
  if (config.optimization?.limits?.maxKeys && config.optimization.limits.maxKeys <= 0) {
    errors.push('Invalid maxKeys limit');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================================================
// CONFIGURACIÓN DE DESARROLLO
// ============================================================================

/**
 * Configuración especial para desarrollo
 */
export function getDevCacheConfig() {
  return {
    ...getCacheConfig(),
    // Desactivar cache en desarrollo si se necesita
    disabled: process.env.DISABLE_CACHE === 'true',
    // Logging verbose
    verbose: true,
    // TTLs muy cortos para testing rápido
    ttl: {
      category: { single: 30, list: 15, hierarchy: 60 },
      http: { publicList: 15, publicDetail: 30 },
    },
  };
}