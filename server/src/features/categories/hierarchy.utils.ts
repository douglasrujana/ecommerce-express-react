/**
 * HIERARCHY VALIDATION AND MANAGEMENT UTILITIES
 * 
 * Utilidades especializadas para validación y gestión de jerarquías de categorías.
 * Maneja la lógica compleja de árboles jerárquicos y validaciones.
 */

import {
  ICategoryRepository,
  Category,
  CategoryTree,
  HierarchyValidationResult,
  MoveCategoryDto,
  CATEGORY_LIMITS,
  CategoryErrorFactory,
} from './index.js';

// ============================================================================
// HIERARCHY VALIDATION
// ============================================================================

/**
 * Validador avanzado de jerarquías
 */
export class AdvancedHierarchyValidator {
  constructor(private readonly repository: ICategoryRepository) {}

  /**
   * Validar estructura completa de jerarquía con análisis detallado
   */
  async validateCompleteHierarchy(): Promise<HierarchyValidationResult> {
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
        limit: 10000,
        includeChildren: true,
      });

      const categories = allCategories.categories;
      const categoryMap = new Map(categories.map(cat => [cat.id, cat]));

      // Validaciones específicas
      await this.validateReferences(categories, categoryMap, result);
      await this.validateDepths(categories, result);
      await this.validateCircularReferences(categories, categoryMap, result);
      await this.validateBusinessRules(categories, result);
      await this.generateWarnings(categories, result);

    } catch (error) {
      result.errors.push(`Error during hierarchy validation: ${(error as Error).message}`);
      result.isValid = false;
    }

    return result;
  }

  /**
   * Validar referencias de padre
   */
  private async validateReferences(
    categories: any[],
    categoryMap: Map<string, any>,
    result: HierarchyValidationResult
  ): Promise<void> {
    for (const category of categories) {
      if (category.parentId) {
        const parent = categoryMap.get(category.parentId);
        if (!parent) {
          result.errors.push(
            `Category "${category.name}" (${category.id}) has invalid parent reference: ${category.parentId}`
          );
          result.isValid = false;
        } else {
          // Validar estado del padre
          if (!parent.isActive && category.isActive) {
            result.warnings.push(
              `Active category "${category.name}" has inactive parent "${parent.name}"`
            );
          }
        }
      }
    }
  }

  /**
   * Validar profundidades
   */
  private async validateDepths(
    categories: any[],
    result: HierarchyValidationResult
  ): Promise<void> {
    for (const category of categories) {
      try {
        const depth = await this.getCategoryDepth(category.id);
        result.maxDepth = Math.max(result.maxDepth, depth);
        
        if (depth > CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH) {
          result.errors.push(
            `Category "${category.name}" exceeds maximum depth: ${depth} > ${CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH}`
          );
          result.isValid = false;
        }
      } catch (error) {
        result.errors.push(
          `Error calculating depth for category "${category.name}": ${(error as Error).message}`
        );
        result.isValid = false;
      }
    }
  }

  /**
   * Detectar referencias circulares
   */
  private async validateCircularReferences(
    categories: any[],
    categoryMap: Map<string, any>,
    result: HierarchyValidationResult
  ): Promise<void> {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const detectCycle = (categoryId: string, path: string[] = []): boolean => {
      if (recursionStack.has(categoryId)) {
        result.errors.push(
          `Circular reference detected in path: ${[...path, categoryId].join(' -> ')}`
        );
        return true;
      }
      
      if (visited.has(categoryId)) {
        return false;
      }

      visited.add(categoryId);
      recursionStack.add(categoryId);

      const category = categoryMap.get(categoryId);
      if (category?.parentId) {
        if (detectCycle(category.parentId, [...path, categoryId])) {
          return true;
        }
      }

      recursionStack.delete(categoryId);
      return false;
    };

    for (const category of categories) {
      if (!visited.has(category.id)) {
        if (detectCycle(category.id)) {
          result.isValid = false;
        }
      }
    }
  }

  /**
   * Validar reglas de negocio
   */
  private async validateBusinessRules(
    categories: any[],
    result: HierarchyValidationResult
  ): Promise<void> {
    // Validar que las categorías raíz estén activas
    const rootCategories = categories.filter(cat => !cat.parentId);
    const inactiveRoots = rootCategories.filter(cat => !cat.isActive);
    
    if (inactiveRoots.length > 0) {
      result.warnings.push(
        `${inactiveRoots.length} root categories are inactive: ${inactiveRoots.map(c => c.name).join(', ')}`
      );
    }

    // Validar orden de clasificación
    const duplicateOrders = this.findDuplicateSortOrders(categories);
    if (duplicateOrders.length > 0) {
      result.warnings.push(
        `Duplicate sort orders found: ${duplicateOrders.join(', ')}`
      );
    }
  }

  /**
   * Generar advertencias adicionales
   */
  private async generateWarnings(
    categories: any[],
    result: HierarchyValidationResult
  ): Promise<void> {
    // Advertencia por profundidad
    if (result.maxDepth > 3) {
      result.warnings.push(
        `Hierarchy is quite deep (${result.maxDepth} levels). Consider flattening for better performance.`
      );
    }

    // Categorías inactivas con hijos activos
    const inactiveWithActiveChildren = categories.filter(cat => 
      !cat.isActive && categories.some(child => child.parentId === cat.id && child.isActive)
    );
    
    if (inactiveWithActiveChildren.length > 0) {
      result.warnings.push(
        `${inactiveWithActiveChildren.length} inactive categories have active children`
      );
    }

    // Categorías sin productos ni hijos
    const emptyCategories = categories.filter(cat => 
      cat.productCount === 0 && cat.childrenCount === 0
    );
    
    if (emptyCategories.length > 0) {
      result.warnings.push(
        `${emptyCategories.length} categories have no products or children`
      );
    }
  }

  /**
   * Obtener profundidad de categoría
   */
  async getCategoryDepth(categoryId: string): Promise<number> {
    const ancestors = await this.repository.findAncestors(categoryId);
    return ancestors.length;
  }

  /**
   * Encontrar órdenes de clasificación duplicados
   */
  private findDuplicateSortOrders(categories: any[]): number[] {
    const orderCounts = new Map<number, number>();
    
    categories.forEach(cat => {
      const count = orderCounts.get(cat.sortOrder) || 0;
      orderCounts.set(cat.sortOrder, count + 1);
    });

    return Array.from(orderCounts.entries())
      .filter(([_, count]) => count > 1)
      .map(([order, _]) => order);
  }
}

// ============================================================================
// HIERARCHY MANAGEMENT
// ============================================================================

/**
 * Gestor de operaciones jerárquicas
 */
export class HierarchyManager {
  constructor(private readonly repository: ICategoryRepository) {}

  /**
   * Mover categoría con validaciones completas
   */
  async moveCategory(data: MoveCategoryDto): Promise<Category> {
    const { categoryId, newParentId, newSortOrder } = data;

    // Validaciones previas
    await this.validateMoveOperation(categoryId, newParentId);

    // Calcular nuevo orden si no se especifica
    const finalSortOrder = newSortOrder ?? await this.calculateOptimalSortOrder(newParentId);

    // Ejecutar movimiento
    return await this.repository.moveCategory({
      categoryId,
      newParentId,
      newSortOrder: finalSortOrder,
    });
  }

  /**
   * Reordenar categorías hermanas
   */
  async reorderSiblings(parentId: string | null, orderedIds: string[]): Promise<void> {
    // Verificar que todas las categorías pertenecen al mismo padre
    const siblings = await this.repository.findChildren(parentId || '');
    const siblingIds = new Set(siblings.map(s => s.id));

    for (const id of orderedIds) {
      if (!siblingIds.has(id)) {
        throw new Error(`Category ${id} is not a child of the specified parent`);
      }
    }

    // Crear actualizaciones de orden
    const updates = orderedIds.map((id, index) => ({
      id,
      sortOrder: index * 10, // Espaciar para permitir inserciones futuras
    }));

    await this.repository.updateSortOrder(updates);
  }

  /**
   * Reorganizar árbol completo
   */
  async reorganizeTree(newStructure: CategoryTreeReorganization[]): Promise<void> {
    // Validar estructura propuesta
    await this.validateTreeReorganization(newStructure);

    // Ejecutar reorganización en transacción
    const updates: Array<{ id: string; parentId: string | null; sortOrder: number }> = [];

    for (const item of newStructure) {
      updates.push({
        id: item.categoryId,
        parentId: item.newParentId,
        sortOrder: item.sortOrder,
      });
    }

    // Aplicar cambios (esto debería ser una transacción en un escenario real)
    for (const update of updates) {
      await this.repository.moveCategory({
        categoryId: update.id,
        newParentId: update.parentId,
        newSortOrder: update.sortOrder,
      });
    }
  }

  /**
   * Balancear árbol jerárquico
   */
  async balanceTree(): Promise<{ moved: number; suggestions: string[] }> {
    const result = { moved: 0, suggestions: [] as string[] };

    // Obtener jerarquía completa
    const hierarchy = await this.repository.findHierarchy({
      maxDepth: 10,
      includeProductCount: true,
    });

    // Identificar categorías que necesitan rebalanceo
    const deepCategories = this.findDeepCategories(hierarchy, 4);
    const heavyCategories = this.findHeavyCategories(hierarchy, 20);

    // Sugerir movimientos para categorías muy profundas
    for (const category of deepCategories) {
      result.suggestions.push(
        `Consider moving "${category.name}" to a higher level (current depth: ${category.level})`
      );
    }

    // Sugerir división para categorías con muchos hijos
    for (const category of heavyCategories) {
      result.suggestions.push(
        `Consider creating subcategories for "${category.name}" (${category.children.length} children)`
      );
    }

    return result;
  }

  /**
   * Validar operación de movimiento
   */
  private async validateMoveOperation(categoryId: string, newParentId: string | null): Promise<void> {
    // Verificar que la categoría existe
    const category = await this.repository.findById(categoryId);
    if (!category) {
      throw CategoryErrorFactory.notFound(categoryId);
    }

    // Verificar nuevo padre si se especifica
    if (newParentId) {
      const newParent = await this.repository.findById(newParentId);
      if (!newParent) {
        throw CategoryErrorFactory.invalidParent(newParentId, 'Parent category not found');
      }

      // Verificar referencias circulares
      const isDescendant = await this.repository.isDescendantOf(newParentId, categoryId);
      if (isDescendant) {
        throw CategoryErrorFactory.circularReference(categoryId, newParentId);
      }

      // Verificar profundidad máxima
      const validator = new AdvancedHierarchyValidator(this.repository);
      const parentDepth = await validator.getCategoryDepth(newParentId);
      if (parentDepth >= CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH) {
        throw CategoryErrorFactory.maxDepthExceeded(
          parentDepth + 1,
          CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH
        );
      }
    }
  }

  /**
   * Calcular orden óptimo para nueva posición
   */
  private async calculateOptimalSortOrder(parentId: string | null): Promise<number> {
    const siblings = await this.repository.findChildren(parentId || '');
    
    if (siblings.length === 0) {
      return 0;
    }

    // Encontrar el mayor orden actual y agregar espacio
    const maxOrder = Math.max(...siblings.map(s => s.sortOrder));
    return maxOrder + 10;
  }

  /**
   * Validar reorganización de árbol
   */
  private async validateTreeReorganization(structure: CategoryTreeReorganization[]): Promise<void> {
    const categoryIds = new Set(structure.map(s => s.categoryId));
    
    // Verificar que no hay duplicados
    if (categoryIds.size !== structure.length) {
      throw new Error('Duplicate category IDs in reorganization structure');
    }

    // Verificar que todas las categorías existen
    for (const item of structure) {
      const category = await this.repository.findById(item.categoryId);
      if (!category) {
        throw CategoryErrorFactory.notFound(item.categoryId);
      }

      // Verificar nuevo padre si se especifica
      if (item.newParentId) {
        const parent = await this.repository.findById(item.newParentId);
        if (!parent) {
          throw CategoryErrorFactory.invalidParent(item.newParentId, 'Parent not found');
        }
      }
    }

    // Verificar que no se crean referencias circulares
    await this.validateNoCircularReferencesInStructure(structure);
  }

  /**
   * Validar que no hay referencias circulares en nueva estructura
   */
  private async validateNoCircularReferencesInStructure(
    structure: CategoryTreeReorganization[]
  ): Promise<void> {
    const parentMap = new Map<string, string | null>();
    
    // Construir mapa de relaciones propuestas
    for (const item of structure) {
      parentMap.set(item.categoryId, item.newParentId);
    }

    // Verificar cada categoría
    for (const item of structure) {
      const visited = new Set<string>();
      let current = item.newParentId;

      while (current) {
        if (visited.has(current)) {
          throw CategoryErrorFactory.circularReference(item.categoryId, current);
        }
        
        if (current === item.categoryId) {
          throw CategoryErrorFactory.circularReference(item.categoryId, current);
        }

        visited.add(current);
        current = parentMap.get(current) || null;
      }
    }
  }

  /**
   * Encontrar categorías muy profundas
   */
  private findDeepCategories(hierarchy: CategoryTree[], maxDepth: number): CategoryTree[] {
    const deep: CategoryTree[] = [];

    const traverse = (categories: CategoryTree[]) => {
      for (const category of categories) {
        if (category.level >= maxDepth) {
          deep.push(category);
        }
        if (category.children.length > 0) {
          traverse(category.children);
        }
      }
    };

    traverse(hierarchy);
    return deep;
  }

  /**
   * Encontrar categorías con muchos hijos
   */
  private findHeavyCategories(hierarchy: CategoryTree[], maxChildren: number): CategoryTree[] {
    const heavy: CategoryTree[] = [];

    const traverse = (categories: CategoryTree[]) => {
      for (const category of categories) {
        if (category.children.length > maxChildren) {
          heavy.push(category);
        }
        if (category.children.length > 0) {
          traverse(category.children);
        }
      }
    };

    traverse(hierarchy);
    return heavy;
  }
}

// ============================================================================
// TREE BUILDING UTILITIES
// ============================================================================

/**
 * Constructor de árboles jerárquicos
 */
export class CategoryTreeBuilder {
  /**
   * Construir árbol desde lista plana de categorías
   */
  static buildTree(categories: Category[], rootParentId: string | null = null): CategoryTree[] {
    const categoryMap = new Map(categories.map(cat => [cat.id, cat]));
    const tree: CategoryTree[] = [];

    // Encontrar categorías raíz
    const rootCategories = categories.filter(cat => cat.parentId === rootParentId);

    for (const rootCategory of rootCategories) {
      const treeNode = this.buildTreeNode(rootCategory, categoryMap, 0);
      tree.push(treeNode);
    }

    return tree;
  }

  /**
   * Construir nodo de árbol recursivamente
   */
  private static buildTreeNode(
    category: Category,
    categoryMap: Map<string, Category>,
    level: number
  ): CategoryTree {
    const children = Array.from(categoryMap.values())
      .filter(cat => cat.parentId === category.id)
      .map(child => this.buildTreeNode(child, categoryMap, level + 1));

    return {
      ...category,
      children,
      level,
      hasChildren: children.length > 0,
      productCount: 0, // Esto debería venir de la consulta original
    };
  }

  /**
   * Aplanar árbol a lista
   */
  static flattenTree(tree: CategoryTree[]): Category[] {
    const flattened: Category[] = [];

    const traverse = (nodes: CategoryTree[]) => {
      for (const node of nodes) {
        flattened.push(node);
        if (node.children.length > 0) {
          traverse(node.children);
        }
      }
    };

    traverse(tree);
    return flattened;
  }

  /**
   * Encontrar nodo en árbol
   */
  static findNodeInTree(tree: CategoryTree[], categoryId: string): CategoryTree | null {
    for (const node of tree) {
      if (node.id === categoryId) {
        return node;
      }
      
      if (node.children.length > 0) {
        const found = this.findNodeInTree(node.children, categoryId);
        if (found) {
          return found;
        }
      }
    }
    
    return null;
  }
}

// ============================================================================
// TYPES
// ============================================================================

export interface CategoryTreeReorganization {
  categoryId: string;
  newParentId: string | null;
  sortOrder: number;
}

export interface HierarchyAnalysis {
  totalNodes: number;
  maxDepth: number;
  averageDepth: number;
  leafNodes: number;
  branchingFactor: number;
  balanceScore: number; // 0-100, higher is better
}

// ============================================================================
// ANALYSIS UTILITIES
// ============================================================================

/**
 * Analizar estructura jerárquica
 */
export function analyzeHierarchyStructure(tree: CategoryTree[]): HierarchyAnalysis {
  let totalNodes = 0;
  let maxDepth = 0;
  let totalDepth = 0;
  let leafNodes = 0;
  let totalChildren = 0;
  let branchingNodes = 0;

  const traverse = (nodes: CategoryTree[], depth: number = 0) => {
    for (const node of nodes) {
      totalNodes++;
      totalDepth += depth;
      maxDepth = Math.max(maxDepth, depth);

      if (node.children.length === 0) {
        leafNodes++;
      } else {
        totalChildren += node.children.length;
        branchingNodes++;
        traverse(node.children, depth + 1);
      }
    }
  };

  traverse(tree);

  const averageDepth = totalNodes > 0 ? totalDepth / totalNodes : 0;
  const branchingFactor = branchingNodes > 0 ? totalChildren / branchingNodes : 0;
  
  // Calcular score de balance (heurística simple)
  const idealDepth = Math.log2(totalNodes);
  const depthScore = maxDepth > 0 ? Math.max(0, 100 - (maxDepth - idealDepth) * 20) : 100;
  const balanceScore = Math.min(100, depthScore);

  return {
    totalNodes,
    maxDepth,
    averageDepth,
    leafNodes,
    branchingFactor,
    balanceScore,
  };
}