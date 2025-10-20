/**
 * CATEGORY UTILITIES
 * 
 * Utilidades auxiliares para el dominio de categorías.
 * Incluye generador de slugs y validadores de jerarquía.
 */

import {
  ISlugGenerator,
  IHierarchyValidator,
  HierarchyValidationResult,
  ICategoryRepository,
  CATEGORY_PATTERNS,
  CATEGORY_LIMITS,
  CategoryErrorFactory,
} from './index.js';

// ============================================================================
// SLUG GENERATOR IMPLEMENTATION
// ============================================================================

export class SlugGenerator implements ISlugGenerator {
  /**
   * Generar slug base a partir de texto
   */
  generateSlug(text: string): string {
    // Usar las utilidades especializadas de slug
    const { generateSlug } = require('./slug.utils.js');
    return generateSlug(text);
  }

  /**
   * Generar slug único verificando duplicados
   */
  async generateUniqueSlug(
    text: string,
    checkExists: (slug: string) => Promise<boolean>
  ): Promise<string> {
    // Usar las utilidades especializadas de slug
    const { generateUniqueSlug } = require('./slug.utils.js');
    return await generateUniqueSlug(text, checkExists);
  }

  /**
   * Validar formato de slug
   */
  validateSlug(slug: string): boolean {
    // Usar las utilidades especializadas de slug
    const { isValidSlugFormat } = require('./slug.utils.js');
    return isValidSlugFormat(slug);
  }
}

// ============================================================================
// HIERARCHY VALIDATOR IMPLEMENTATION
// ============================================================================

export class HierarchyValidator implements IHierarchyValidator {
  constructor(private readonly repository: ICategoryRepository) {}

  /**
   * Validar que no se creen referencias circulares
   */
  async validateCircularReference(categoryId: string, newParentId: string): Promise<boolean> {
    if (categoryId === newParentId) {
      return false; // No puede ser padre de sí mismo
    }

    try {
      // Verificar si newParentId es descendiente de categoryId
      const isDescendant = await this.repository.isDescendantOf(newParentId, categoryId);
      return !isDescendant; // Es válido si NO es descendiente
    } catch (error) {
      // Si hay error al verificar, asumir que no es válido por seguridad
      return false;
    }
  }

  /**
   * Validar profundidad máxima
   */
  async validateMaxDepth(categoryId: string, maxDepth: number): Promise<boolean> {
    try {
      const currentDepth = await this.getCategoryDepth(categoryId);
      return currentDepth <= maxDepth;
    } catch (error) {
      return false;
    }
  }

  /**
   * Obtener profundidad actual de una categoría
   */
  async getCategoryDepth(categoryId: string): Promise<number> {
    try {
      const ancestors = await this.repository.findAncestors(categoryId);
      return ancestors.length;
    } catch (error) {
      throw CategoryErrorFactory.notFound(categoryId);
    }
  }

  /**
   * Validar estructura completa de jerarquía
   */
  async validateFullHierarchy(): Promise<HierarchyValidationResult> {
    const result: HierarchyValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      maxDepth: 0,
    };

    try {
      // Obtener todas las categorías
      const allCategories = await this.repository.findMany({
        page: 1,
        limit: 10000, // Obtener todas
        includeChildren: false,
      });

      const categories = allCategories.categories;
      const categoryMap = new Map(categories.map(cat => [cat.id, cat]));

      // Validar cada categoría
      for (const category of categories) {
        // Validar referencias de padre
        if (category.parentId) {
          const parent = categoryMap.get(category.parentId);
          if (!parent) {
            result.errors.push(`Category ${category.name} (${category.id}) has invalid parent reference: ${category.parentId}`);
            result.isValid = false;
          } else if (!parent.isActive && category.isActive) {
            result.warnings.push(`Active category ${category.name} has inactive parent ${parent.name}`);
          }
        }

        // Validar profundidad
        try {
          const depth = await this.getCategoryDepth(category.id);
          result.maxDepth = Math.max(result.maxDepth, depth);
          
          if (depth > CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH) {
            result.errors.push(`Category ${category.name} exceeds maximum depth: ${depth} > ${CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH}`);
            result.isValid = false;
          }
        } catch (error) {
          result.errors.push(`Error calculating depth for category ${category.name}: ${(error as Error).message}`);
          result.isValid = false;
        }
      }

      // Detectar posibles ciclos
      const visited = new Set<string>();
      const recursionStack = new Set<string>();

      const detectCycle = (categoryId: string): boolean => {
        if (recursionStack.has(categoryId)) {
          return true; // Ciclo detectado
        }
        if (visited.has(categoryId)) {
          return false; // Ya procesado
        }

        visited.add(categoryId);
        recursionStack.add(categoryId);

        const category = categoryMap.get(categoryId);
        if (category?.parentId) {
          if (detectCycle(category.parentId)) {
            return true;
          }
        }

        recursionStack.delete(categoryId);
        return false;
      };

      for (const category of categories) {
        if (!visited.has(category.id)) {
          if (detectCycle(category.id)) {
            result.errors.push(`Circular reference detected involving category ${category.name} (${category.id})`);
            result.isValid = false;
          }
        }
      }

      // Generar advertencias adicionales
      if (result.maxDepth > 3) {
        result.warnings.push(`Hierarchy is quite deep (${result.maxDepth} levels). Consider flattening for better performance.`);
      }

      const inactiveWithActiveChildren = categories.filter(cat => 
        !cat.isActive && categories.some(child => child.parentId === cat.id && child.isActive)
      );
      
      if (inactiveWithActiveChildren.length > 0) {
        result.warnings.push(`${inactiveWithActiveChildren.length} inactive categories have active children`);
      }

    } catch (error) {
      result.errors.push(`Error during hierarchy validation: ${(error as Error).message}`);
      result.isValid = false;
    }

    return result;
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Crear instancia del generador de slugs
 */
export function createSlugGenerator(): ISlugGenerator {
  return new SlugGenerator();
}

/**
 * Crear instancia del validador de jerarquías
 */
export function createHierarchyValidator(repository: ICategoryRepository): IHierarchyValidator {
  return new HierarchyValidator(repository);
}

/**
 * Normalizar nombre de categoría
 */
export function normalizeCategoryName(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, ' ') // Normalizar espacios múltiples
    .replace(/^\w/, c => c.toUpperCase()); // Capitalizar primera letra
}

/**
 * Validar que una categoría se puede mover de forma segura
 */
export async function validateCategoryMove(
  repository: ICategoryRepository,
  categoryId: string,
  newParentId: string | null
): Promise<{ canMove: boolean; reason?: string }> {
  try {
    // Verificar que la categoría existe
    const category = await repository.findById(categoryId);
    if (!category) {
      return { canMove: false, reason: 'Category not found' };
    }

    // Si no hay nuevo padre, siempre se puede mover a raíz
    if (!newParentId) {
      return { canMove: true };
    }

    // Verificar que el nuevo padre existe
    const newParent = await repository.findById(newParentId);
    if (!newParent) {
      return { canMove: false, reason: 'New parent category not found' };
    }

    // Verificar que no se mueva a sí mismo
    if (categoryId === newParentId) {
      return { canMove: false, reason: 'Cannot move category to itself' };
    }

    // Verificar referencias circulares
    const validator = createHierarchyValidator(repository);
    const isValidMove = await validator.validateCircularReference(categoryId, newParentId);
    if (!isValidMove) {
      return { canMove: false, reason: 'Would create circular reference' };
    }

    // Verificar profundidad máxima
    const newParentDepth = await validator.getCategoryDepth(newParentId);
    if (newParentDepth >= CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH) {
      return { canMove: false, reason: `Would exceed maximum depth of ${CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH}` };
    }

    return { canMove: true };
  } catch (error) {
    return { canMove: false, reason: `Validation error: ${(error as Error).message}` };
  }
}

/**
 * Generar estadísticas de uso de categorías
 */
export async function generateCategoryStats(repository: ICategoryRepository) {
  const allCategories = await repository.findMany({
    page: 1,
    limit: 10000,
    includeChildren: true,
  });

  const categories = allCategories.categories;
  
  const stats = {
    totalCategories: categories.length,
    activeCategories: categories.filter(cat => cat.isActive).length,
    rootCategories: categories.filter(cat => !cat.parentId).length,
    maxDepth: 0,
    categoriesWithProducts: categories.filter(cat => cat.productCount > 0).length,
    categoriesWithChildren: categories.filter(cat => cat.childrenCount > 0).length,
    averageProductsPerCategory: 0,
    averageChildrenPerCategory: 0,
  };

  // Calcular profundidad máxima
  const validator = createHierarchyValidator(repository);
  for (const category of categories) {
    try {
      const depth = await validator.getCategoryDepth(category.id);
      stats.maxDepth = Math.max(stats.maxDepth, depth);
    } catch (error) {
      // Ignorar errores de categorías individuales
    }
  }

  // Calcular promedios
  if (categories.length > 0) {
    stats.averageProductsPerCategory = categories.reduce((sum, cat) => sum + cat.productCount, 0) / categories.length;
    stats.averageChildrenPerCategory = categories.reduce((sum, cat) => sum + cat.childrenCount, 0) / categories.length;
  }

  return stats;
}