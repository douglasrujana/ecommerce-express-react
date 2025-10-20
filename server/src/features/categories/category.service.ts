/**
 * CATEGORY SERVICE IMPLEMENTATION
 * 
 * Implementación del servicio de categorías con lógica de negocio completa.
 * Maneja todas las reglas de dominio y coordina operaciones del repositorio.
 */

import {
  ICategoryService,
  ICategoryRepository,
  ISlugGenerator,
  IHierarchyValidator,
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
  CategoryListResponseDto,
  CategoryQueryParams,
  CategoryHierarchyParams,
  CategoryTree,
  Category,
  MoveCategoryDto,
  HierarchyValidationResult,
  CategoryStats,
  CategoryErrorFactory,
  CATEGORY_LIMITS,
  CATEGORY_DEFAULTS,
  CategoryValidation,
  normalizeCategoryName,
  validateCategoryMove,
} from './index.js';
import { categoryCacheService } from './category.cache.js';

export class CategoryService implements ICategoryService {
  constructor(
    private readonly repository: ICategoryRepository,
    private readonly slugGenerator: ISlugGenerator,
    private readonly hierarchyValidator: IHierarchyValidator
  ) {}

  // ============================================================================
  // OPERACIONES CRUD
  // ============================================================================

  async createCategory(data: CreateCategoryDto): Promise<CategoryResponseDto> {
    // Validar datos de entrada
    await this.validateCreateData(data);

    // Normalizar nombre
    const normalizedName = normalizeCategoryName(data.name);

    // Generar slug único
    const slug = await this.generateUniqueSlug(normalizedName);

    // Validar jerarquía si tiene padre
    if (data.parentId) {
      await this.validateParentCategory(data.parentId);
      await this.validateHierarchyDepth(data.parentId);
    }

    // Crear categoría
    const category = await this.repository.create({
      ...data,
      name: normalizedName,
      slug,
    });

    // Invalidar cache relacionado
    await this.invalidateCacheAfterWrite();

    // Convertir a DTO de respuesta
    return await this.toCategoryResponseDto(category);
  }

  async getCategoryById(id: string): Promise<CategoryResponseDto> {
    // Intentar obtener del cache
    const cached = await categoryCacheService.getCategory(id);
    if (cached) {
      return await this.toCategoryResponseDto(cached);
    }

    // Obtener de la base de datos
    const category = await this.repository.findById(id, true);
    
    if (!category) {
      throw CategoryErrorFactory.notFound(id);
    }

    // Guardar en cache
    await categoryCacheService.setCategory(category);

    return await this.toCategoryResponseDto(category);
  }

  async getCategoryBySlug(slug: string): Promise<CategoryResponseDto> {
    // Intentar obtener del cache
    const cached = await categoryCacheService.getCategoryBySlug(slug);
    if (cached) {
      return await this.toCategoryResponseDto(cached);
    }

    // Obtener de la base de datos
    const category = await this.repository.findBySlug(slug, true);
    
    if (!category) {
      throw CategoryErrorFactory.notFound(slug, 'slug');
    }

    // Guardar en cache
    await categoryCacheService.setCategory(category);

    return await this.toCategoryResponseDto(category);
  }

  async getCategories(params: CategoryQueryParams): Promise<CategoryListResponseDto> {
    // Crear objetos de filtros y paginación
    const filters = {
      search: params.search,
      isActive: params.isActive,
      parentId: params.parentId,
    };
    
    const pagination = {
      page: params.page || 1,
      limit: params.limit || 10,
      sortBy: params.sortBy || 'name',
      sortOrder: params.sortOrder || 'asc',
    };

    // Intentar obtener del cache
    const cached = await categoryCacheService.getCategoryList(filters, pagination);
    if (cached) {
      return cached;
    }

    // Obtener de la base de datos
    const result = await this.repository.findMany(params);

    // Guardar en cache
    await categoryCacheService.setCategoryList(filters, pagination, result);

    return result;
  }

  async updateCategory(id: string, data: UpdateCategoryDto): Promise<CategoryResponseDto> {
    // Verificar que la categoría existe
    const existingCategory = await this.repository.findById(id);
    if (!existingCategory) {
      throw CategoryErrorFactory.notFound(id);
    }

    // Validar datos de actualización
    await this.validateUpdateData(id, data);

    // Preparar datos de actualización
    const updateData: UpdateCategoryDto = { ...data };

    // Normalizar nombre si se proporciona
    if (data.name) {
      updateData.name = normalizeCategoryName(data.name);
    }

    // Validar cambio de padre si se proporciona
    if (data.parentId !== undefined) {
      if (data.parentId) {
        await this.validateParentCategory(data.parentId);
        await this.validateCircularReference(id, data.parentId);
        await this.validateHierarchyDepth(data.parentId);
      }
    }

    // Actualizar categoría
    const updatedCategory = await this.repository.update(id, updateData);

    // Invalidar cache específico y relacionado
    await categoryCacheService.invalidateCategory(id, existingCategory.slug);
    await this.invalidateCacheAfterWrite();

    return await this.toCategoryResponseDto(updatedCategory);
  }

  async deleteCategory(id: string): Promise<void> {
    // Verificar que la categoría existe
    const category = await this.repository.findById(id);
    if (!category) {
      throw CategoryErrorFactory.notFound(id);
    }

    // Validar que se puede eliminar
    const canDelete = await this.canDeleteCategory(id);
    if (!canDelete.canDelete) {
      if (canDelete.reason?.includes('products')) {
        const productCount = await this.repository.countProducts(id);
        throw CategoryErrorFactory.hasProducts(id, productCount);
      }
      if (canDelete.reason?.includes('children')) {
        const childrenCount = await this.repository.countChildren(id);
        throw CategoryErrorFactory.hasChildren(id, childrenCount);
      }
      throw new Error(canDelete.reason || 'Cannot delete category');
    }

    // Eliminar categoría
    await this.repository.delete(id);

    // Invalidar cache específico y relacionado
    await categoryCacheService.invalidateCategory(id, category.slug);
    await this.invalidateCacheAfterWrite();
  }

  // ============================================================================
  // OPERACIONES JERÁRQUICAS
  // ============================================================================

  async getCategoryHierarchy(params?: CategoryHierarchyParams): Promise<CategoryTree[]> {
    // Si no hay parámetros específicos, intentar cache
    if (!params || Object.keys(params).length === 0) {
      const cached = await categoryCacheService.getHierarchy();
      if (cached) {
        return cached;
      }
    }

    // Obtener de la base de datos
    const hierarchy = await this.repository.findHierarchy(params);

    // Guardar en cache solo si es la jerarquía completa
    if (!params || Object.keys(params).length === 0) {
      await categoryCacheService.setHierarchy(hierarchy);
    }

    return hierarchy;
  }

  async getCategoryPath(categoryId: string): Promise<Category[]> {
    return await this.repository.findPath(categoryId);
  }

  async moveCategory(data: MoveCategoryDto): Promise<CategoryResponseDto> {
    const { categoryId, newParentId } = data;

    // Validar que la categoría existe
    const category = await this.repository.findById(categoryId);
    if (!category) {
      throw CategoryErrorFactory.notFound(categoryId);
    }

    // Validar el movimiento
    const moveValidation = await validateCategoryMove(this.repository, categoryId, newParentId);
    if (!moveValidation.canMove) {
      if (moveValidation.reason?.includes('circular')) {
        throw CategoryErrorFactory.circularReference(categoryId, newParentId || '');
      }
      if (moveValidation.reason?.includes('itself')) {
        throw CategoryErrorFactory.moveToSelf(categoryId);
      }
      if (moveValidation.reason?.includes('depth')) {
        throw CategoryErrorFactory.maxDepthExceeded(0, CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH);
      }
      throw new Error(moveValidation.reason || 'Cannot move category');
    }

    // Ejecutar movimiento
    const movedCategory = await this.repository.moveCategory(data);

    return await this.toCategoryResponseDto(movedCategory);
  }

  // ============================================================================
  // VALIDACIONES
  // ============================================================================

  async validateHierarchy(categoryId?: string): Promise<HierarchyValidationResult> {
    if (categoryId) {
      // Validar categoría específica
      const category = await this.repository.findById(categoryId);
      if (!category) {
        return {
          isValid: false,
          errors: [`Category ${categoryId} not found`],
          warnings: [],
          maxDepth: 0,
        };
      }

      const depth = await this.hierarchyValidator.getCategoryDepth(categoryId);
      const isValidDepth = await this.hierarchyValidator.validateMaxDepth(categoryId, CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH);

      return {
        isValid: isValidDepth,
        errors: isValidDepth ? [] : [`Category exceeds maximum depth: ${depth} > ${CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH}`],
        warnings: depth > 3 ? [`Category is quite deep (${depth} levels)`] : [],
        maxDepth: depth,
      };
    }

    // Validar jerarquía completa
    return await this.hierarchyValidator.validateFullHierarchy();
  }

  async generateUniqueSlug(name: string, excludeId?: string): Promise<string> {
    return await this.slugGenerator.generateUniqueSlug(
      name,
      async (slug: string) => {
        return await this.repository.existsBySlug(slug, excludeId);
      }
    );
  }

  async canDeleteCategory(categoryId: string): Promise<{ canDelete: boolean; reason?: string }> {
    // Verificar productos
    const productCount = await this.repository.countProducts(categoryId);
    if (productCount > 0) {
      return { canDelete: false, reason: `Category has ${productCount} products` };
    }

    // Verificar subcategorías
    const childrenCount = await this.repository.countChildren(categoryId);
    if (childrenCount > 0) {
      return { canDelete: false, reason: `Category has ${childrenCount} children` };
    }

    return { canDelete: true };
  }

  // ============================================================================
  // ESTADÍSTICAS
  // ============================================================================

  async getCategoryStats(): Promise<CategoryStats> {
    // Calcular estadísticas (no cacheamos esto por ahora para mantener datos actualizados)
    const allCategories = await this.repository.findMany({
      page: 1,
      limit: 10000, // Obtener todas
    });

    const categories = allCategories.categories;
    
    let maxDepth = 0;
    for (const category of categories) {
      try {
        const depth = await this.hierarchyValidator.getCategoryDepth(category.id);
        maxDepth = Math.max(maxDepth, depth);
      } catch (error) {
        // Ignorar errores individuales
      }
    }

    const stats = {
      totalCategories: categories.length,
      activeCategories: categories.filter(cat => cat.isActive).length,
      rootCategories: categories.filter(cat => !cat.parent).length,
      maxDepth,
      categoriesWithProducts: categories.filter(cat => cat.productCount > 0).length,
      categoriesWithChildren: categories.filter(cat => cat.childrenCount > 0).length,
    };

    return stats;
  }

  // ============================================================================
  // MÉTODOS PRIVADOS DE VALIDACIÓN
  // ============================================================================

  private async validateCreateData(data: CreateCategoryDto): Promise<void> {
    // Validar nombre
    if (!CategoryValidation.isValidName(data.name)) {
      throw CategoryErrorFactory.invalidName(data.name, 'Invalid name format');
    }

    // Verificar nombre único
    const nameExists = await this.repository.existsByName(data.name);
    if (nameExists) {
      throw CategoryErrorFactory.nameExists(data.name);
    }

    // Validar descripción
    if (!CategoryValidation.isValidDescription(data.description)) {
      throw new Error('Invalid description format');
    }

    // Validar imagen
    if (!CategoryValidation.isValidImageUrl(data.image)) {
      throw new Error('Invalid image URL format');
    }

    // Validar orden
    if (data.sortOrder !== undefined && !CategoryValidation.isValidSortOrder(data.sortOrder)) {
      throw new Error('Invalid sort order');
    }
  }

  private async validateUpdateData(id: string, data: UpdateCategoryDto): Promise<void> {
    // Validar nombre si se proporciona
    if (data.name !== undefined) {
      if (!CategoryValidation.isValidName(data.name)) {
        throw CategoryErrorFactory.invalidName(data.name, 'Invalid name format');
      }

      // Verificar nombre único (excluyendo la categoría actual)
      const nameExists = await this.repository.existsByName(data.name, id);
      if (nameExists) {
        throw CategoryErrorFactory.nameExists(data.name);
      }
    }

    // Validar descripción
    if (data.description !== undefined && !CategoryValidation.isValidDescription(data.description)) {
      throw new Error('Invalid description format');
    }

    // Validar imagen
    if (data.image !== undefined && !CategoryValidation.isValidImageUrl(data.image)) {
      throw new Error('Invalid image URL format');
    }

    // Validar orden
    if (data.sortOrder !== undefined && !CategoryValidation.isValidSortOrder(data.sortOrder)) {
      throw new Error('Invalid sort order');
    }
  }

  private async validateParentCategory(parentId: string): Promise<void> {
    const parent = await this.repository.findById(parentId);
    if (!parent) {
      throw CategoryErrorFactory.invalidParent(parentId, 'Parent category not found');
    }

    if (!parent.isActive) {
      throw CategoryErrorFactory.invalidParent(parentId, 'Parent category is inactive');
    }
  }

  private async validateCircularReference(categoryId: string, newParentId: string): Promise<void> {
    const isValid = await this.hierarchyValidator.validateCircularReference(categoryId, newParentId);
    if (!isValid) {
      throw CategoryErrorFactory.circularReference(categoryId, newParentId);
    }
  }

  private async validateHierarchyDepth(parentId: string): Promise<void> {
    const parentDepth = await this.hierarchyValidator.getCategoryDepth(parentId);
    const newDepth = parentDepth + 1;

    if (newDepth > CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH) {
      throw CategoryErrorFactory.maxDepthExceeded(newDepth, CATEGORY_LIMITS.MAX_HIERARCHY_DEPTH);
    }
  }

  private async toCategoryResponseDto(category: Category | any): Promise<CategoryResponseDto> {
    const [childrenCount, productCount] = await Promise.all([
      this.repository.countChildren(category.id),
      this.repository.countProducts(category.id),
    ]);

    return {
      ...category,
      parent: category.parent || null,
      childrenCount,
      productCount,
    };
  }

  /**
   * Invalidar cache después de operaciones de escritura
   */
  private async invalidateCacheAfterWrite(): Promise<void> {
    try {
      await Promise.all([
        categoryCacheService.invalidateCategoryLists(),
        categoryCacheService.invalidateHierarchies(),
        categoryCacheService.invalidateSearches(),
      ]);
    } catch (error) {
      console.warn('Error invalidating cache after write operation:', error);
    }
  }
}