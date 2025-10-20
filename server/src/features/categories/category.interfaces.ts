/**
 * CATEGORY INTERFACES
 * 
 * Interfaces para definir contratos de repositorio y servicios.
 * Siguiendo principios de Clean Architecture y Dependency Inversion.
 */

import {
  Category,
  CategoryWithRelations,
  CategoryTree,
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
  CategoryListResponseDto,
  CategoryQueryParams,
  CategoryHierarchyParams,
  MoveCategoryDto,
  HierarchyValidationResult,
  CategoryStats,
} from './category.types.js';

// ============================================================================
// REPOSITORY INTERFACE
// ============================================================================

/**
 * Interfaz del repositorio de categorías
 * Define todas las operaciones de acceso a datos
 */
export interface ICategoryRepository {
  // ========== CRUD BÁSICO ==========
  
  /**
   * Crear una nueva categoría
   */
  create(data: CreateCategoryDto & { slug: string }): Promise<Category>;
  
  /**
   * Buscar categoría por ID
   */
  findById(id: string, includeRelations?: boolean): Promise<CategoryWithRelations | null>;
  
  /**
   * Buscar categoría por slug
   */
  findBySlug(slug: string, includeRelations?: boolean): Promise<CategoryWithRelations | null>;
  
  /**
   * Buscar múltiples categorías con filtros y paginación
   */
  findMany(params: CategoryQueryParams): Promise<CategoryListResponseDto>;
  
  /**
   * Actualizar categoría por ID
   */
  update(id: string, data: UpdateCategoryDto): Promise<Category>;
  
  /**
   * Eliminar categoría por ID
   */
  delete(id: string): Promise<void>;
  
  // ========== CONSULTAS ESPECÍFICAS ==========
  
  /**
   * Verificar si existe una categoría con el nombre dado
   */
  existsByName(name: string, excludeId?: string): Promise<boolean>;
  
  /**
   * Verificar si existe una categoría con el slug dado
   */
  existsBySlug(slug: string, excludeId?: string): Promise<boolean>;
  
  /**
   * Contar productos en una categoría
   */
  countProducts(categoryId: string): Promise<number>;
  
  /**
   * Contar subcategorías de una categoría
   */
  countChildren(categoryId: string): Promise<number>;
  
  // ========== CONSULTAS JERÁRQUICAS ==========
  
  /**
   * Obtener todas las categorías raíz (sin padre)
   */
  findRootCategories(includeChildren?: boolean): Promise<CategoryWithRelations[]>;
  
  /**
   * Obtener hijos directos de una categoría
   */
  findChildren(parentId: string): Promise<Category[]>;
  
  /**
   * Obtener todos los descendientes de una categoría
   */
  findDescendants(parentId: string): Promise<Category[]>;
  
  /**
   * Obtener todos los ancestros de una categoría
   */
  findAncestors(categoryId: string): Promise<Category[]>;
  
  /**
   * Obtener el árbol completo de categorías
   */
  findHierarchy(params?: CategoryHierarchyParams): Promise<CategoryTree[]>;
  
  /**
   * Obtener la ruta completa (breadcrumb) de una categoría
   */
  findPath(categoryId: string): Promise<Category[]>;
  
  /**
   * Verificar si una categoría es descendiente de otra
   */
  isDescendantOf(categoryId: string, ancestorId: string): Promise<boolean>;
  
  // ========== OPERACIONES DE REORDENAMIENTO ==========
  
  /**
   * Actualizar el orden de múltiples categorías
   */
  updateSortOrder(updates: Array<{ id: string; sortOrder: number }>): Promise<void>;
  
  /**
   * Mover categoría a nueva posición en la jerarquía
   */
  moveCategory(data: MoveCategoryDto): Promise<Category>;
}

// ============================================================================
// SERVICE INTERFACE
// ============================================================================

/**
 * Interfaz del servicio de categorías
 * Define la lógica de negocio y reglas de dominio
 */
export interface ICategoryService {
  // ========== OPERACIONES CRUD ==========
  
  /**
   * Crear nueva categoría con validaciones de negocio
   */
  createCategory(data: CreateCategoryDto): Promise<CategoryResponseDto>;
  
  /**
   * Obtener categoría por ID con datos relacionados
   */
  getCategoryById(id: string): Promise<CategoryResponseDto>;
  
  /**
   * Obtener categoría por slug con datos relacionados
   */
  getCategoryBySlug(slug: string): Promise<CategoryResponseDto>;
  
  /**
   * Listar categorías con filtros y paginación
   */
  getCategories(params: CategoryQueryParams): Promise<CategoryListResponseDto>;
  
  /**
   * Actualizar categoría con validaciones
   */
  updateCategory(id: string, data: UpdateCategoryDto): Promise<CategoryResponseDto>;
  
  /**
   * Eliminar categoría con validaciones de dependencias
   */
  deleteCategory(id: string): Promise<void>;
  
  // ========== OPERACIONES JERÁRQUICAS ==========
  
  /**
   * Obtener árbol completo de categorías
   */
  getCategoryHierarchy(params?: CategoryHierarchyParams): Promise<CategoryTree[]>;
  
  /**
   * Obtener breadcrumb de una categoría
   */
  getCategoryPath(categoryId: string): Promise<Category[]>;
  
  /**
   * Mover categoría en la jerarquía
   */
  moveCategory(data: MoveCategoryDto): Promise<CategoryResponseDto>;
  
  // ========== VALIDACIONES ==========
  
  /**
   * Validar estructura jerárquica
   */
  validateHierarchy(categoryId?: string): Promise<HierarchyValidationResult>;
  
  /**
   * Generar slug único a partir del nombre
   */
  generateUniqueSlug(name: string, excludeId?: string): Promise<string>;
  
  /**
   * Validar que se puede eliminar una categoría
   */
  canDeleteCategory(categoryId: string): Promise<{ canDelete: boolean; reason?: string }>;
  
  // ========== ESTADÍSTICAS ==========
  
  /**
   * Obtener estadísticas generales de categorías
   */
  getCategoryStats(): Promise<CategoryStats>;
}

// ============================================================================
// SLUG GENERATOR INTERFACE
// ============================================================================

/**
 * Interfaz para el generador de slugs
 */
export interface ISlugGenerator {
  /**
   * Generar slug base a partir de texto
   */
  generateSlug(text: string): string;
  
  /**
   * Generar slug único verificando duplicados
   */
  generateUniqueSlug(
    text: string,
    checkExists: (slug: string) => Promise<boolean>
  ): Promise<string>;
  
  /**
   * Validar formato de slug
   */
  validateSlug(slug: string): boolean;
}

// ============================================================================
// HIERARCHY VALIDATOR INTERFACE
// ============================================================================

/**
 * Interfaz para validador de jerarquías
 */
export interface IHierarchyValidator {
  /**
   * Validar que no se creen referencias circulares
   */
  validateCircularReference(categoryId: string, newParentId: string): Promise<boolean>;
  
  /**
   * Validar profundidad máxima
   */
  validateMaxDepth(categoryId: string, maxDepth: number): Promise<boolean>;
  
  /**
   * Obtener profundidad actual de una categoría
   */
  getCategoryDepth(categoryId: string): Promise<number>;
  
  /**
   * Validar estructura completa de jerarquía
   */
  validateFullHierarchy(): Promise<HierarchyValidationResult>;
}