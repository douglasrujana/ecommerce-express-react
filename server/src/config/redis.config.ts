/**
 * REDIS CONFIGURATION - Configuración de Cache con Redis
 * 
 * Configuración completa de Redis para caching de categorías.
 * Incluye configuración por ambiente, conexión resiliente y monitoreo.
 */

import Redis from 'ioredis';
import { config } from './index.js';

// ============================================================================
// REDIS CONFIGURATION
// ============================================================================

export const redisConfig = {
  // Configuración de conexión
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '0', 10),
    
    // Configuración de conexión
    connectTimeout: 10000,
    lazyConnect: true,
    maxRetriesPerRequest: 3,
    retryDelayOnFailover: 100,
    
    // Pool de conexiones
    family: 4, // IPv4
    keepAlive: true,
    
    // Configuración específica por ambiente
    ...(config.isProduction && {
      // Configuración adicional para producción
      tls: process.env.REDIS_TLS === 'true' ? {} : undefined,
      connectTimeout: 30000,
      maxRetriesPerRequest: 5,
    }),
  },

  // TTL por defecto para diferentes tipos de cache
  ttl: {
    categories: {
      list: 5 * 60, // 5 minutos para listas
      single: 10 * 60, // 10 minutos para categorías individuales
      hierarchy: 15 * 60, // 15 minutos para jerarquía completa
      search: 2 * 60, // 2 minutos para búsquedas
      stats: 30 * 60, // 30 minutos para estadísticas
    },
    
    // TTL para otros tipos de datos
    products: {
      list: 3 * 60,
      single: 8 * 60,
    },
    
    // TTL para datos de usuario
    user: {
      profile: 15 * 60,
      preferences: 30 * 60,
    },
  },

  // Prefijos para organizar las claves
  keyPrefixes: {
    categories: 'cat:',
    categoryList: 'cat:list:',
    categoryHierarchy: 'cat:hierarchy:',
    categorySearch: 'cat:search:',
    categoryStats: 'cat:stats',
    products: 'prod:',
    user: 'user:',
    session: 'sess:',
  },

  // Configuración de clustering (para producción)
  cluster: {
    enabled: process.env.REDIS_CLUSTER === 'true',
    nodes: process.env.REDIS_CLUSTER_NODES?.split(',') || [],
    options: {
      redisOptions: {
        password: process.env.REDIS_PASSWORD,
      },
    },
  },
};

// ============================================================================
// REDIS CLIENT FACTORY
// ============================================================================

let redisClient: Redis | null = null;
let isConnected = false;

/**
 * Crear cliente Redis con configuración resiliente
 */
export function createRedisClient(): Redis {
  if (redisClient && isConnected) {
    return redisClient;
  }

  try {
    // Crear cliente según configuración
    if (redisConfig.cluster.enabled && redisConfig.cluster.nodes.length > 0) {
      // Modo cluster para producción
      redisClient = new Redis.Cluster(
        redisConfig.cluster.nodes.map(node => {
          const [host, port] = node.split(':');
          return { host, port: parseInt(port, 10) };
        }),
        redisConfig.cluster.options
      );
    } else {
      // Modo single instance
      redisClient = new Redis(redisConfig.connection);
    }

    // Event listeners para monitoreo
    redisClient.on('connect', () => {
      isConnected = true;
      console.log('✅ Redis connected successfully');
    });

    redisClient.on('ready', () => {
      console.log('🚀 Redis client ready');
    });

    redisClient.on('error', (error) => {
      isConnected = false;
      console.error('❌ Redis connection error:', error.message);
      
      // En desarrollo, no es crítico
      if (config.isDevelopment) {
        console.warn('⚠️  Redis not available - caching disabled');
      }
    });

    redisClient.on('close', () => {
      isConnected = false;
      console.warn('⚠️  Redis connection closed');
    });

    redisClient.on('reconnecting', () => {
      console.log('🔄 Redis reconnecting...');
    });

    return redisClient;
  } catch (error) {
    console.error('❌ Failed to create Redis client:', error);
    
    // En desarrollo, devolver cliente mock
    if (config.isDevelopment) {
      console.warn('⚠️  Using mock Redis client for development');
      return createMockRedisClient();
    }
    
    throw error;
  }
}

/**
 * Cliente Redis mock para desarrollo sin Redis
 */
function createMockRedisClient(): any {
  const mockStorage = new Map<string, { value: string; expiry?: number }>();

  return {
    async get(key: string): Promise<string | null> {
      const item = mockStorage.get(key);
      if (!item) return null;
      
      if (item.expiry && Date.now() > item.expiry) {
        mockStorage.delete(key);
        return null;
      }
      
      return item.value;
    },

    async set(key: string, value: string, mode?: string, duration?: number): Promise<string> {
      const expiry = duration ? Date.now() + (duration * 1000) : undefined;
      mockStorage.set(key, { value, expiry });
      return 'OK';
    },

    async setex(key: string, seconds: number, value: string): Promise<string> {
      const expiry = Date.now() + (seconds * 1000);
      mockStorage.set(key, { value, expiry });
      return 'OK';
    },

    async del(...keys: string[]): Promise<number> {
      let deleted = 0;
      keys.forEach(key => {
        if (mockStorage.delete(key)) deleted++;
      });
      return deleted;
    },

    async exists(...keys: string[]): Promise<number> {
      return keys.filter(key => mockStorage.has(key)).length;
    },

    async flushall(): Promise<string> {
      mockStorage.clear();
      return 'OK';
    },

    async keys(pattern: string): Promise<string[]> {
      const regex = new RegExp(pattern.replace(/\*/g, '.*'));
      return Array.from(mockStorage.keys()).filter(key => regex.test(key));
    },

    // Event emitter mock
    on: () => {},
    emit: () => {},
    removeAllListeners: () => {},

    // Connection mock
    disconnect: () => Promise.resolve(),
    quit: () => Promise.resolve(),
  };
}

/**
 * Obtener cliente Redis (singleton)
 */
export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = createRedisClient();
  }
  return redisClient;
}

/**
 * Verificar si Redis está disponible
 */
export async function isRedisAvailable(): Promise<boolean> {
  try {
    const client = getRedisClient();
    await client.ping();
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Cerrar conexión Redis
 */
export async function closeRedisConnection(): Promise<void> {
  if (redisClient) {
    try {
      await redisClient.quit();
      console.log('✅ Redis connection closed gracefully');
    } catch (error) {
      console.error('❌ Error closing Redis connection:', error);
    } finally {
      redisClient = null;
      isConnected = false;
    }
  }
}

/**
 * Obtener estadísticas de Redis
 */
export async function getRedisStats(): Promise<any> {
  try {
    const client = getRedisClient();
    const info = await client.info();
    const dbsize = await client.dbsize();
    
    return {
      connected: isConnected,
      dbsize,
      info: parseRedisInfo(info),
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Parsear información de Redis
 */
function parseRedisInfo(info: string): Record<string, any> {
  const parsed: Record<string, any> = {};
  const sections = info.split('\r\n\r\n');
  
  sections.forEach(section => {
    const lines = section.split('\r\n');
    const sectionName = lines[0]?.replace('# ', '');
    
    if (sectionName) {
      parsed[sectionName] = {};
      lines.slice(1).forEach(line => {
        if (line && line.includes(':')) {
          const [key, value] = line.split(':');
          parsed[sectionName][key] = isNaN(Number(value)) ? value : Number(value);
        }
      });
    }
  });
  
  return parsed;
}

// ============================================================================
// HEALTH CHECK
// ============================================================================

/**
 * Health check para Redis
 */
export async function redisHealthCheck(): Promise<{
  status: 'healthy' | 'unhealthy';
  latency?: number;
  error?: string;
}> {
  try {
    const start = Date.now();
    const client = getRedisClient();
    
    await client.ping();
    
    const latency = Date.now() - start;
    
    return {
      status: 'healthy',
      latency,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}