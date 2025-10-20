/**
 * CATEGORY CONSTANTS
 * 
 * Constantes y configuraciones para el dominio de categorías.
 * Centraliza valores de configuración y límites del sistema.
 */

// ============================================================================
// BUSINESS RULES CONSTANTS
// ============================================================================

/**
 * Límites y restricciones de negocio
 */
export const CATEGORY_LIMITS = {
  /** Longitud máxima del nombre de categoría */
  MAX_NAME_LENGTH: 100,
  
  /** Longitud mínima del nombre de categoría */
  MIN_NAME_LENGTH: 2,
  
  /** Longitud máxima del slug */
  MAX_SLUG_LENGTH: 120,
  
  /** Longitud máxima de la descripción */
  MAX_DESCRIPTION_LENGTH: 1000,
  
  /** Longitud máxima de la URL de imagen */
  MAX_IMAGE_URL_LENGTH: 500,
  
  /** Profundidad máxima de jerarquía permitida */
  MAX_HIERARCHY_DEPTH: 5,
  
  /** Número máximo de categorías por página */
  MAX_PAGE_SIZE: 100,
  
  /** Tamaño de página por defecto */
  DEFAULT_PAGE_SIZE: 20,
  
  /** Orden máximo permitido */
  MAX_SORT_ORDER: 9999,
} as const;

// ============================================================================
// VALIDATION PATTERNS
// ============================================================================

/**
 * Patrones de validación
 */
export const CATEGORY_PATTERNS = {
  /** Patrón para nombres válidos (letras, números, espacios, guiones, apostrofes) */
  NAME_PATTERN: /^[a-zA-Z0-9\s\-'&.()]+$/,
  
  /** Patrón para slugs válidos (letras minúsculas, números, guiones) */
  SLUG_PATTERN: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  
  /** Caracteres no permitidos en nombres */
  INVALID_NAME_CHARS: /[<>{}[\]\\\/^`|~]/,
  
  /** Palabras reservadas que no se pueden usar como slug */
  RESERVED_SLUGS: [
    'admin', 'api', 'www', 'mail', 'ftp', 'localhost',
    'root', 'new', 'edit', 'delete', 'create', 'update',
    'search', 'category', 'categories', 'product', 'products',
    'null', 'undefined', 'true', 'false'
  ],
} as const;

// ============================================================================
// DEFAULT VALUES
// ============================================================================

/**
 * Valores por defecto
 */
export const CATEGORY_DEFAULTS = {
  /** Estado activo por defecto */
  IS_ACTIVE: true,
  
  /** Orden de clasificación por defecto */
  SORT_ORDER: 0,
  
  /** Página por defecto para consultas */
  DEFAULT_PAGE: 1,
  
  /** Límite por defecto para consultas */
  DEFAULT_LIMIT: CATEGORY_LIMITS.DEFAULT_PAGE_SIZE,
  
  /** Orden por defecto para listados */
  DEFAULT_SORT_BY: 'sortOrder' as const,
  
  /** Dirección de orden por defecto */
  DEFAULT_SORT_ORDER: 'asc' as const,
  
  /** Profundidad máxima por defecto para consultas de jerarquía */
  DEFAULT_MAX_DEPTH: 3,
} as const;

// ============================================================================
// CACHE CONFIGURATION
// ============================================================================

/**
 * Configuración de caché
 */
export const CATEGORY_CACHE = {
  /** TTL para caché de categorías individuales (1 hora) */
  CATEGORY_TTL: 60 * 60,
  
  /** TTL para caché de jerarquía completa (30 minutos) */
  HIERARCHY_TTL: 30 * 60,
  
  /** TTL para caché de listados (15 minutos) */
  LIST_TTL: 15 * 60,
  
  /** TTL para caché de estadísticas (5 minutos) */
  STATS_TTL: 5 * 60,
  
  /** Prefijos de claves de caché */
  KEYS: {
    CATEGORY: 'category:',
    CATEGORY_BY_SLUG: 'category:slug:',
    HIERARCHY: 'category:hierarchy',
    LIST: 'category:list:',
    STATS: 'category:stats',
    CHILDREN: 'category:children:',
    ANCESTORS: 'category:ancestors:',
  },
} as const;

// ============================================================================
// ERROR MESSAGES
// ============================================================================

/**
 * Mensajes de error estándar
 */
export const CATEGORY_MESSAGES = {
  // Errores de validación
  NAME_REQUIRED: 'Category name is required',
  NAME_TOO_SHORT: `Category name must be at least ${CATEGORY_LIMITS.MIN_NAME_LENGTH} characters`,
  NAME_TOO_LONG: `Category name cannot exceed ${CATEGORY_LIMITS.MAX_NAME_LENGTH} characters`,
  NAME_INVALID_FORMAT: 'Category name contains invalid characters',
  NAME_EXISTS: 'A category with this name already exists',
  
  SLUG_INVALID_FORMAT: 'Slug must contain only lowercase letters, numbers, and hyphens',
  SLUG_EXISTS: 'A category with this slug already exists',
  SLUG_RESERVED: 'This slug is reserved and cannot be used',
  
  DESCRIPTION_TOO_LONG: `Description cannot exceed ${CATEGORY_LIMITS.MAX_DESCRIPTION_LENGTH} characters`,
  IMAGE_URL_TOO_LONG: `Image URL cannot exceed ${CATEGORY_LIMITS.MAX_IMAGE_URL_LENGTH} characters`,
  
  // Errores de jerarquía
  PARENT_NOT_FOUND: 'Parent category not found',
  PARENT_INACTIVE: 'Parent category is inactive',
  CIRCULAR_REFERENCE: 'Cannot set category as its own descendant',
  MAX_DEPTH_EXCEEDED: `Maximum hierarchy depth of ${CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH} levels exceeded`,
  
  // Errores de eliminación
  CATEGORY_NOT_FOUND: 'Category not found',
  HAS_CHILDREN: 'Cannot delete category with subcategories',
  HAS_PRODUCTS: 'Cannot delete category with products',
  
  // Errores de operación
  MOVE_TO_SELF: 'Cannot move category to itself',
  MOVE_TO_DESCENDANT: 'Cannot move category to its own descendant',
  INVALID_SORT_ORDER: 'Sort order must be a non-negative number',
  
  // Mensajes de éxito
  CREATED_SUCCESS: 'Category created successfully',
  UPDATED_SUCCESS: 'Category updated successfully',
  DELETED_SUCCESS: 'Category deleted successfully',
  MOVED_SUCCESS: 'Category moved successfully',
} as const;

// ============================================================================
// QUERY CONSTANTS
// ============================================================================

/**
 * Constantes para consultas
 */
export const CATEGORY_QUERIES = {
  /** Campos incluidos por defecto en consultas */
  DEFAULT_SELECT: {
    id: true,
    name: true,
    slug: true,
    description: true,
    image: true,
    parentId: true,
    isActive: true,
    sortOrder: true,
    createdAt: true,
    updatedAt: true,
  },
  
  /** Relaciones incluidas para consultas con relaciones */
  WITH_RELATIONS: {
    parent: {
      select: {
        id: true,
        name: true,
        slug: true,
      },
    },
    children: {
      select: {
        id: true,
        name: true,
        slug: true,
        isActive: true,
        sortOrder: true,
      },
      where: {
        isActive: true,
      },
      orderBy: {
        sortOrder: 'asc' as const,
      },
    },
    _count: {
      select: {
        products: true,
        children: true,
      },
    },
  },
  
  /** Orden por defecto para listados */
  DEFAULT_ORDER_BY: [
    { sortOrder: 'asc' as const },
    { name: 'asc' as const },
  ],
} as const;

// ============================================================================
// TYPE EXPORTS
// ============================================================================

/**
 * Tipos derivados de las constantes
 */
export type CategorySortBy = 'name' | 'createdAt' | 'sortOrder';
export type CategorySortOrder = 'asc' | 'desc';
export type CategoryCacheKey = keyof typeof CATEGORY_CACHE.KEYS;