# Sistema de Cache con Redis

## Descripción General

El sistema de cache implementado utiliza Redis para optimizar el rendimiento de las operaciones de categorías, reduciendo la carga en la base de datos y mejorando los tiempos de respuesta.

## Arquitectura del Cache

### Componentes Principales

1. **CategoryCacheService**: Servicio principal de cache para categorías
2. **Cache Middleware**: Middleware HTTP para cache automático
3. **Redis Configuration**: Configuración robusta con fallback
4. **Cache Controllers**: Endpoints de administración del cache

### Tipos de Cache Implementados

#### 1. Cache de Categorías Individuales
- **Clave**: `cat:{id}` y `cat:slug:{slug}`
- **TTL**: 10 minutos
- **Uso**: Categorías por ID y slug

#### 2. Cache de Listas de Categorías
- **Clave**: `cat:list:{hash}`
- **TTL**: 5 minutos
- **Uso**: Listas paginadas con filtros

#### 3. Cache de Jerarquías
- **Clave**: `cat:hierarchy:{parent}`
- **TTL**: 15 minutos
- **Uso**: Árboles de categorías

#### 4. Cache de Búsquedas
- **Clave**: `cat:search:{hash}`
- **TTL**: 2 minutos
- **Uso**: Resultados de búsqueda

#### 5. Cache HTTP
- **Clave**: `http:{method}:{path}?{query}`
- **TTL**: Variable según endpoint
- **Uso**: Respuestas HTTP completas

## Configuración

### Variables de Entorno

```bash
# Redis básico
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Redis avanzado
REDIS_TLS=false
REDIS_CLUSTER=false
REDIS_CLUSTER_NODES=

# Configuración por ambiente
NODE_ENV=development|production
```

### Configuración por Ambiente

#### Desarrollo
- Cliente mock si Redis no está disponible
- Logs detallados de conexión
- TTL más cortos para testing

#### Producción
- Conexión TLS opcional
- Soporte para clustering
- Configuración resiliente
- Logs optimizados

## Estrategias de Cache

### 1. Cache-Aside Pattern
```typescript
// Leer del cache primero
const cached = await cache.get(key);
if (cached) return cached;

// Si no existe, obtener de DB
const data = await database.get(id);

// Guardar en cache para próximas consultas
await cache.set(key, data, ttl);
return data;
```

### 2. Write-Through Pattern
```typescript
// Escribir en DB
const result = await database.update(id, data);

// Invalidar cache relacionado
await cache.invalidate(key);
await cache.invalidatePattern('related:*');

return result;
```

### 3. Cache Warming
```typescript
// Precargar datos frecuentes
await cache.warmUp([
  'popular-categories',
  'main-hierarchy',
  'featured-products'
]);
```

## Invalidación de Cache

### Estrategias de Invalidación

#### 1. Invalidación Específica
```typescript
// Al actualizar una categoría
await cache.invalidateCategory(categoryId, slug);
```

#### 2. Invalidación por Patrón
```typescript
// Al cambiar jerarquías
await cache.invalidatePattern('cat:hierarchy:*');
await cache.invalidatePattern('cat:list:*');
```

#### 3. Invalidación Completa
```typescript
// En operaciones críticas
await cache.invalidateAll();
```

### Eventos que Disparan Invalidación

- **Crear categoría**: Listas, jerarquías, búsquedas
- **Actualizar categoría**: Categoría específica + relacionados
- **Eliminar categoría**: Categoría específica + relacionados
- **Mover categoría**: Jerarquías completas
- **Cambiar estado**: Listas públicas

## Monitoreo y Administración

### Endpoints de Administración

```http
# Estadísticas del cache
GET /api/admin/categories/cache/stats

# Limpiar cache
POST /api/admin/categories/cache/clear
Content-Type: application/json
{
  "type": "all|categories|http|lists|hierarchies|searches"
}

# Salud del cache
GET /api/admin/categories/cache/health
```

### Métricas Disponibles

- **Hit Rate**: Porcentaje de aciertos del cache
- **Key Count**: Número de claves almacenadas
- **Memory Usage**: Uso de memoria de Redis
- **Connection Status**: Estado de la conexión
- **Latency**: Tiempo de respuesta de Redis

## Optimizaciones Implementadas

### 1. Compresión de Claves
```typescript
// Hash de parámetros complejos
const hash = hashString(JSON.stringify(filters));
const key = `cat:list:${hash}`;
```

### 2. TTL Inteligente
```typescript
// TTL basado en tipo de dato
const ttl = {
  categories: { single: 600, list: 300, hierarchy: 900 },
  searches: { results: 120 },
  stats: { general: 1800 }
};
```

### 3. Fallback Graceful
```typescript
// Si Redis falla, continuar sin cache
if (!(await isRedisAvailable())) {
  return await database.query();
}
```

### 4. Batch Operations
```typescript
// Invalidación en lote
await Promise.all([
  cache.invalidateLists(),
  cache.invalidateHierarchies(),
  cache.invalidateSearches()
]);
```

## Mejores Prácticas

### 1. Naming Conventions
- Usar prefijos consistentes (`cat:`, `prod:`, `user:`)
- Incluir versión en claves críticas
- Usar separadores claros (`:`)

### 2. TTL Management
- TTL cortos para datos dinámicos
- TTL largos para datos estáticos
- TTL basados en patrones de uso

### 3. Error Handling
- Nunca fallar por errores de cache
- Logs detallados para debugging
- Fallback a base de datos siempre

### 4. Memory Management
- Monitorear uso de memoria
- Implementar políticas de expulsión
- Limpiar claves huérfanas

## Troubleshooting

### Problemas Comunes

#### 1. Cache Miss Alto
```bash
# Verificar TTL
redis-cli TTL cat:list:abc123

# Verificar patrones de invalidación
# Revisar logs de invalidación
```

#### 2. Memoria Alta
```bash
# Analizar uso por tipo
redis-cli --bigkeys

# Limpiar claves expiradas
redis-cli FLUSHEXPIRED
```

#### 3. Conexión Lenta
```bash
# Verificar latencia
redis-cli --latency

# Verificar configuración de red
ping redis-host
```

### Comandos Útiles

```bash
# Estadísticas generales
redis-cli INFO stats

# Claves por patrón
redis-cli KEYS "cat:*"

# Memoria por clave
redis-cli MEMORY USAGE cat:hierarchy:root

# Limpiar cache específico
redis-cli DEL cat:list:*
```

## Roadmap

### Próximas Mejoras

1. **Cache Distribuido**: Soporte para múltiples instancias
2. **Cache Inteligente**: ML para predicción de acceso
3. **Compresión**: Compresión automática de valores grandes
4. **Métricas Avanzadas**: Dashboard de monitoreo
5. **Cache Warming**: Precarga automática inteligente

### Consideraciones de Escalabilidad

- **Sharding**: Distribución de claves por hash
- **Replicación**: Réplicas de solo lectura
- **Clustering**: Redis Cluster para alta disponibilidad
- **CDN Integration**: Cache en edge locations