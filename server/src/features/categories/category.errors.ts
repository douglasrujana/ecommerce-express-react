/**
 * CATEGORY ERROR CLASSES
 * 
 * Clases de error específicas para el dominio de categorías.
 * Proporciona errores tipados y códigos específicos para mejor manejo.
 */

// ============================================================================
// ERROR CODES ENUM
// ============================================================================

/**
 * Códigos de error específicos para categorías
 */
export enum CategoryErrorCode {
  // Errores de existencia
  CATEGORY_NOT_FOUND = 'CATEGORY_NOT_FOUND',
  CATEGORY_NAME_EXISTS = 'CATEGORY_NAME_EXISTS',
  CATEGORY_SLUG_EXISTS = 'CATEGORY_SLUG_EXISTS',
  
  // Errores de jerarquía
  INVALID_PARENT_CATEGORY = 'INVALID_PARENT_CATEGORY',
  CIRCULAR_REFERENCE = 'CIRCULAR_REFERENCE',
  MAX_DEPTH_EXCEEDED = 'MAX_DEPTH_EXCEEDED',
  
  // Errores de dependencias
  CATEGORY_HAS_CHILDREN = 'CATEGORY_HAS_CHILDREN',
  CATEGORY_HAS_PRODUCTS = 'CATEGORY_HAS_PRODUCTS',
  
  // Errores de validación
  INVALID_SLUG_FORMAT = 'INVALID_SLUG_FORMAT',
  INVALID_NAME_FORMAT = 'INVALID_NAME_FORMAT',
  INVALID_SORT_ORDER = 'INVALID_SORT_ORDER',
  
  // Errores de operación
  MOVE_TO_DESCENDANT = 'MOVE_TO_DESCENDANT',
  MOVE_TO_SELF = 'MOVE_TO_SELF',
}

// ============================================================================
// BASE ERROR CLASS
// ============================================================================

/**
 * Clase base para errores de categoría
 */
export abstract class CategoryError extends Error {
  abstract readonly code: CategoryErrorCode;
  abstract readonly statusCode: number;
  
  constructor(
    message: string,
    public readonly details?: Record<string, any>
  ) {
    super(message);
    this.name = this.constructor.name;
    
    // Mantener stack trace en V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
  
  /**
   * Convertir error a objeto JSON para respuestas API
   */
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
      statusCode: this.statusCode,
    };
  }
}

// ============================================================================
// SPECIFIC ERROR CLASSES
// ============================================================================

/**
 * Error cuando no se encuentra una categoría
 */
export class CategoryNotFoundError extends CategoryError {
  readonly code = CategoryErrorCode.CATEGORY_NOT_FOUND;
  readonly statusCode = 404;
  
  constructor(identifier: string, type: 'id' | 'slug' = 'id') {
    super(`Category not found with ${type}: ${identifier}`, { identifier, type });
  }
}

/**
 * Error cuando ya existe una categoría con el mismo nombre
 */
export class CategoryNameExistsError extends CategoryError {
  readonly code = CategoryErrorCode.CATEGORY_NAME_EXISTS;
  readonly statusCode = 409;
  
  constructor(name: string) {
    super(`Category with name '${name}' already exists`, { name });
  }
}

/**
 * Error cuando ya existe una categoría con el mismo slug
 */
export class CategorySlugExistsError extends CategoryError {
  readonly code = CategoryErrorCode.CATEGORY_SLUG_EXISTS;
  readonly statusCode = 409;
  
  constructor(slug: string) {
    super(`Category with slug '${slug}' already exists`, { slug });
  }
}

/**
 * Error cuando se intenta usar un padre inválido
 */
export class InvalidParentCategoryError extends CategoryError {
  readonly code = CategoryErrorCode.INVALID_PARENT_CATEGORY;
  readonly statusCode = 400;
  
  constructor(parentId: string, reason?: string) {
    const message = reason 
      ? `Invalid parent category ${parentId}: ${reason}`
      : `Invalid parent category: ${parentId}`;
    super(message, { parentId, reason });
  }
}

/**
 * Error cuando se detecta una referencia circular
 */
export class CircularReferenceError extends CategoryError {
  readonly code = CategoryErrorCode.CIRCULAR_REFERENCE;
  readonly statusCode = 400;
  
  constructor(categoryId: string, parentId: string) {
    super(
      `Circular reference detected: category ${categoryId} cannot be child of ${parentId}`,
      { categoryId, parentId }
    );
  }
}

/**
 * Error cuando se excede la profundidad máxima
 */
export class MaxDepthExceededError extends CategoryError {
  readonly code = CategoryErrorCode.MAX_DEPTH_EXCEEDED;
  readonly statusCode = 400;
  
  constructor(currentDepth: number, maxDepth: number) {
    super(
      `Maximum hierarchy depth exceeded: ${currentDepth} > ${maxDepth}`,
      { currentDepth, maxDepth }
    );
  }
}

/**
 * Error cuando se intenta eliminar una categoría con hijos
 */
export class CategoryHasChildrenError extends CategoryError {
  readonly code = CategoryErrorCode.CATEGORY_HAS_CHILDREN;
  readonly statusCode = 400;
  
  constructor(categoryId: string, childrenCount: number) {
    super(
      `Cannot delete category ${categoryId}: has ${childrenCount} subcategories`,
      { categoryId, childrenCount }
    );
  }
}

/**
 * Error cuando se intenta eliminar una categoría con productos
 */
export class CategoryHasProductsError extends CategoryError {
  readonly code = CategoryErrorCode.CATEGORY_HAS_PRODUCTS;
  readonly statusCode = 400;
  
  constructor(categoryId: string, productCount: number) {
    super(
      `Cannot delete category ${categoryId}: has ${productCount} products`,
      { categoryId, productCount }
    );
  }
}

/**
 * Error de formato de slug inválido
 */
export class InvalidSlugFormatError extends CategoryError {
  readonly code = CategoryErrorCode.INVALID_SLUG_FORMAT;
  readonly statusCode = 400;
  
  constructor(slug: string, reason?: string) {
    const message = reason 
      ? `Invalid slug format '${slug}': ${reason}`
      : `Invalid slug format: ${slug}`;
    super(message, { slug, reason });
  }
}

/**
 * Error de formato de nombre inválido
 */
export class InvalidNameFormatError extends CategoryError {
  readonly code = CategoryErrorCode.INVALID_NAME_FORMAT;
  readonly statusCode = 400;
  
  constructor(name: string, reason?: string) {
    const message = reason 
      ? `Invalid name format '${name}': ${reason}`
      : `Invalid name format: ${name}`;
    super(message, { name, reason });
  }
}

/**
 * Error cuando se intenta mover a un descendiente
 */
export class MoveToDescendantError extends CategoryError {
  readonly code = CategoryErrorCode.MOVE_TO_DESCENDANT;
  readonly statusCode = 400;
  
  constructor(categoryId: string, targetId: string) {
    super(
      `Cannot move category ${categoryId} to its descendant ${targetId}`,
      { categoryId, targetId }
    );
  }
}

/**
 * Error cuando se intenta mover a sí mismo
 */
export class MoveToSelfError extends CategoryError {
  readonly code = CategoryErrorCode.MOVE_TO_SELF;
  readonly statusCode = 400;
  
  constructor(categoryId: string) {
    super(
      `Cannot move category ${categoryId} to itself`,
      { categoryId }
    );
  }
}

// ============================================================================
// ERROR FACTORY
// ============================================================================

/**
 * Factory para crear errores de categoría
 */
export class CategoryErrorFactory {
  static notFound(identifier: string, type: 'id' | 'slug' = 'id'): CategoryNotFoundError {
    return new CategoryNotFoundError(identifier, type);
  }
  
  static nameExists(name: string): CategoryNameExistsError {
    return new CategoryNameExistsError(name);
  }
  
  static slugExists(slug: string): CategorySlugExistsError {
    return new CategorySlugExistsError(slug);
  }
  
  static invalidParent(parentId: string, reason?: string): InvalidParentCategoryError {
    return new InvalidParentCategoryError(parentId, reason);
  }
  
  static circularReference(categoryId: string, parentId: string): CircularReferenceError {
    return new CircularReferenceError(categoryId, parentId);
  }
  
  static maxDepthExceeded(currentDepth: number, maxDepth: number): MaxDepthExceededError {
    return new MaxDepthExceededError(currentDepth, maxDepth);
  }
  
  static hasChildren(categoryId: string, childrenCount: number): CategoryHasChildrenError {
    return new CategoryHasChildrenError(categoryId, childrenCount);
  }
  
  static hasProducts(categoryId: string, productCount: number): CategoryHasProductsError {
    return new CategoryHasProductsError(categoryId, productCount);
  }
  
  static invalidSlug(slug: string, reason?: string): InvalidSlugFormatError {
    return new InvalidSlugFormatError(slug, reason);
  }
  
  static invalidName(name: string, reason?: string): InvalidNameFormatError {
    return new InvalidNameFormatError(name, reason);
  }
  
  static moveToDescendant(categoryId: string, targetId: string): MoveToDescendantError {
    return new MoveToDescendantError(categoryId, targetId);
  }
  
  static moveToSelf(categoryId: string): MoveToSelfError {
    return new MoveToSelfError(categoryId);
  }
}

// ============================================================================
// ERROR UTILITIES
// ============================================================================

/**
 * Verificar si un error es de tipo CategoryError
 */
export function isCategoryError(error: unknown): error is CategoryError {
  return error instanceof CategoryError;
}

/**
 * Obtener código de estado HTTP apropiado para un error
 */
export function getErrorStatusCode(error: unknown): number {
  if (isCategoryError(error)) {
    return error.statusCode;
  }
  return 500; // Internal Server Error por defecto
}

/**
 * Formatear error para respuesta API
 */
export function formatErrorResponse(error: unknown) {
  if (isCategoryError(error)) {
    return error.toJSON();
  }
  
  return {
    name: 'InternalServerError',
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred',
    statusCode: 500,
  };
}