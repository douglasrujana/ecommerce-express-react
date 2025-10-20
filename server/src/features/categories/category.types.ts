/**
 * CATEGORY DOMAIN TYPES
 * 
 * Definiciones de tipos para el dominio de categorías con soporte jerárquico.
 * Usa esquemas compartidos de Zod para DTOs y define tipos específicos del servidor.
 */

// ============================================================================
// IMPORTS FROM SHARED SCHEMAS
// ============================================================================

// Importar tipos y esquemas desde el paquete compartido
export type {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryQueryParams,
  CategoryHierarchyQueryParams,
  MoveCategoryDto,
  ReorderCategoriesDto,
  CategoryResponseDto,
  CategoryListResponseDto,
  CategoryTreeDto,
  CategoryStatsDto,
} from '../../../../shared/src/schemas/category.js';

// Importar esquemas para validación
export {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  categorySlugSchema,
  categoryQuerySchema,
  categoryHierarchyQuerySchema,
  moveCategorySchema,
  reorderCategoriesSchema,
} from '../../../../shared/src/schemas/category.js';

// ============================================================================
// SERVER-SPECIFIC INTERFACES
// ============================================================================

/**
 * Interfaz principal de Category que coincide con el modelo Prisma
 */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Category con relaciones incluidas (para consultas con include)
 */
export interface CategoryWithRelations extends Category {
  parent?: Category | null;
  children?: Category[];
  products?: Array<{
    id: string;
    name: string;
    price: number;
  }>;
  _count?: {
    products: number;
    children: number;
  };
}

/**
 * Estructura de árbol jerárquico para navegación (alias del tipo compartido)
 */
export type CategoryTree = CategoryTreeDto;

// ============================================================================
// TYPE ALIASES FOR SHARED TYPES
// ============================================================================

/**
 * Alias para parámetros de jerarquía (del esquema compartido)
 */
export type CategoryHierarchyParams = CategoryHierarchyQueryParams;

// ============================================================================
// RE-EXPORTS
// ============================================================================

// Re-exportar tipos de error desde el archivo dedicado
export type { CategoryErrorCode } from './category.errors.js';
export type { CategoryError } from './category.errors.js';

// ============================================================================
// SERVER-SPECIFIC UTILITY TYPES
// ============================================================================

/**
 * Resultado de validación de jerarquía (específico del servidor)
 */
export interface HierarchyValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  maxDepth: number;
}

/**
 * Alias para estadísticas (del esquema compartido)
 */
export type CategoryStats = CategoryStatsDto;