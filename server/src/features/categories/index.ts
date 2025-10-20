/**
 * CATEGORY DOMAIN EXPORTS
 * 
 * Punto de entrada principal para el dominio de categorías.
 * Exporta todos los tipos, interfaces, errores y constantes.
 */

// ============================================================================
// CORE TYPES AND INTERFACES
// ============================================================================

export type {
  // Core entities
  Category,
  CategoryWithRelations,
  CategoryTree,
  
  // DTOs
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
  CategoryListResponseDto,
  
  // Query parameters
  CategoryQueryParams,
  CategoryHierarchyParams,
  
  // Utility types
  MoveCategoryDto,
  HierarchyValidationResult,
  CategoryStats,
} from './category.types.js';

// ============================================================================
// INTERFACES
// ============================================================================

export type {
  ICategoryRepository,
  ICategoryService,
  ISlugGenerator,
  IHierarchyValidator,
} from './category.interfaces.js';

// ============================================================================
// IMPLEMENTATIONS
// ============================================================================

export { CategoryRepository } from './category.repository.js';
export { CategoryService } from './category.service.js';

// ============================================================================
// MIDDLEWARE
// ============================================================================

export {
  publicCategoryMiddleware,
  adminCategoryMiddleware,
  writeCategoryMiddleware,
  utilityCategoryMiddleware,
  auditCategoryOperation,
  categorySecurityHeaders,
  validateInactiveAccess,
  sanitizeQueryParams,
} from './category.middleware.js';

// ============================================================================
// ERROR HANDLING
// ============================================================================

export {
  categoryErrorHandler,
  categoryErrorRecovery,
  categoryErrorAnalytics,
  categoryErrorPrevention,
  categoryErrorMiddlewareStack,
} from './category.error-handler.js';

// ============================================================================
// UTILITIES
// ============================================================================

export {
  SlugGenerator,
  HierarchyValidator,
  createSlugGenerator,
  createHierarchyValidator,
  normalizeCategoryName,
  validateCategoryMove,
  generateCategoryStats,
} from './category.utils.js';

// ============================================================================
// SLUG UTILITIES
// ============================================================================

export {
  generateSlug,
  generateUniqueSlug,
  generateSlugVariations,
  isValidSlugFormat,
  validateSlugWithDetails,
  suggestSlugCorrections,
  normalizeTextForSlug,
  extractKeywordsForSlug,
  areSlugsimilar,
  analyzeSlugQuality,
} from './slug.utils.js';

export type {
  SlugGenerationOptions,
  SlugQualityAnalysis,
} from './slug.utils.js';

// ============================================================================
// HIERARCHY UTILITIES
// ============================================================================

export {
  AdvancedHierarchyValidator,
  HierarchyManager,
  CategoryTreeBuilder,
  analyzeHierarchyStructure,
} from './hierarchy.utils.js';

export type {
  CategoryTreeReorganization,
  HierarchyAnalysis,
} from './hierarchy.utils.js';

// ============================================================================
// ERROR CLASSES AND TYPES
// ============================================================================

export {
  // Error codes enum
  CategoryErrorCode,
  
  // Base error class
  CategoryError,
  
  // Specific error classes
  CategoryNotFoundError,
  CategoryNameExistsError,
  CategorySlugExistsError,
  InvalidParentCategoryError,
  CircularReferenceError,
  MaxDepthExceededError,
  CategoryHasChildrenError,
  CategoryHasProductsError,
  InvalidSlugFormatError,
  InvalidNameFormatError,
  MoveToDescendantError,
  MoveToSelfError,
  
  // Error factory
  CategoryErrorFactory,
  
  // Error utilities
  isCategoryError,
  getErrorStatusCode,
  formatErrorResponse,
} from './category.errors.js';

// ============================================================================
// CONSTANTS
// ============================================================================

export {
  CATEGORY_LIMITS,
  CATEGORY_PATTERNS,
  CATEGORY_DEFAULTS,
  CATEGORY_CACHE,
  CATEGORY_MESSAGES,
  CATEGORY_QUERIES,
} from './category.constants.js';

export type {
  CategorySortBy,
  CategorySortOrder,
  CategoryCacheKey,
} from './category.constants.js';

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Utilidades de validación para categorías
 */
export const CategoryValidation = {
  /**
   * Validar nombre de categoría
   */
  isValidName(name: string): boolean {
    if (!name || typeof name !== 'string') return false;
    if (name.length < CATEGORY_LIMITS.MIN_NAME_LENGTH) return false;
    if (name.length > CATEGORY_LIMITS.MAX_NAME_LENGTH) return false;
    if (CATEGORY_PATTERNS.INVALID_NAME_CHARS.test(name)) return false;
    return CATEGORY_PATTERNS.NAME_PATTERN.test(name.trim());
  },
  
  /**
   * Validar formato de slug
   */
  isValidSlug(slug: string): boolean {
    if (!slug || typeof slug !== 'string') return false;
    if (slug.length > CATEGORY_LIMITS.MAX_SLUG_LENGTH) return false;
    if (CATEGORY_PATTERNS.RESERVED_SLUGS.includes(slug.toLowerCase())) return false;
    return CATEGORY_PATTERNS.SLUG_PATTERN.test(slug);
  },
  
  /**
   * Validar descripción
   */
  isValidDescription(description: string | null | undefined): boolean {
    if (description === null || description === undefined) return true;
    if (typeof description !== 'string') return false;
    return description.length <= CATEGORY_LIMITS.MAX_DESCRIPTION_LENGTH;
  },
  
  /**
   * Validar URL de imagen
   */
  isValidImageUrl(imageUrl: string | null | undefined): boolean {
    if (imageUrl === null || imageUrl === undefined) return true;
    if (typeof imageUrl !== 'string') return false;
    return imageUrl.length <= CATEGORY_LIMITS.MAX_IMAGE_URL_LENGTH;
  },
  
  /**
   * Validar orden de clasificación
   */
  isValidSortOrder(sortOrder: number): boolean {
    return Number.isInteger(sortOrder) && sortOrder >= 0 && sortOrder <= CATEGORY_LIMITS.MAX_SORT_ORDER;
  },
} as const;

// Re-import constants for validation utilities
import {
  CATEGORY_LIMITS,
  CATEGORY_PATTERNS,
} from './category.constants.js';