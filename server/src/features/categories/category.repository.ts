/**
 * CATEGORY REPOSITORY IMPLEMENTATION
 * 
 * Implementación del repositorio de categorías usando Prisma.
 * Maneja todas las operaciones de acceso a datos para categorías.
 */

import { PrismaClient, Prisma } from '@prisma/client';
import {
  ICategoryRepository,
  Category,
  CategoryWithRelations,
  CategoryTree,
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryListResponseDto,
  CategoryQueryParams,
  CategoryHierarchyParams,
  MoveCategoryDto,
  CATEGORY_DEFAULTS,
  CATEGORY_QUERIES,
  CategoryErrorFactory,
} from './index.js';

export class CategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // ============================================================================
  // CRUD BÁSICO
  // ============================================================================

  async create(data: CreateCategoryDto & { slug: string }): Promise<Category> {
    try {
      return await this.prisma.category.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description || null,
          image: data.image || null,
          parentId: data.parentId || null,
          isActive: data.isActive ?? CATEGORY_DEFAULTS.IS_ACTIVE,
          sortOrder: data.sortOrder ?? CATEGORY_DEFAULTS.SORT_ORDER,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const target = error.meta?.target as string[];
          if (target?.includes('slug')) {
            throw CategoryErrorFactory.slugExists(data.slug);
          }
          if (target?.includes('name')) {
            throw CategoryErrorFactory.nameExists(data.name);
          }
        }
        if (error.code === 'P2003') {
          throw CategoryErrorFactory.invalidParent(
            data.parentId || '',
            'Parent category does not exist'
          );
        }
      }
      throw error;
    }
  }

  async findById(
    id: string,
    includeRelations: boolean = false
  ): Promise<CategoryWithRelations | null> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      select: {
        ...CATEGORY_QUERIES.DEFAULT_SELECT,
        ...(includeRelations ? CATEGORY_QUERIES.WITH_RELATIONS : {}),
      },
    });

    return category as CategoryWithRelations | null;
  }

  async findBySlug(
    slug: string,
    includeRelations: boolean = false
  ): Promise<CategoryWithRelations | null> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      select: {
        ...CATEGORY_QUERIES.DEFAULT_SELECT,
        ...(includeRelations ? CATEGORY_QUERIES.WITH_RELATIONS : {}),
      },
    });

    return category as CategoryWithRelations | null;
  }

  async findMany(params: CategoryQueryParams): Promise<CategoryListResponseDto> {
    const {
      page = CATEGORY_DEFAULTS.DEFAULT_PAGE,
      limit = CATEGORY_DEFAULTS.DEFAULT_LIMIT,
      search,
      parentId,
      isActive,
      sortBy = CATEGORY_DEFAULTS.DEFAULT_SORT_BY,
      sortOrder = CATEGORY_DEFAULTS.DEFAULT_SORT_ORDER,
      includeChildren = false,
      includeProducts = false,
    } = params;

    // Construir condiciones WHERE
    const where: Prisma.CategoryWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (parentId !== undefined) {
      where.parentId = parentId === 'root' ? null : parentId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    // Construir ordenamiento
    const orderBy: Prisma.CategoryOrderByWithRelationInput[] = [];
    
    if (sortBy === 'name') {
      orderBy.push({ name: sortOrder });
    } else if (sortBy === 'createdAt') {
      orderBy.push({ createdAt: sortOrder });
    } else if (sortBy === 'sortOrder') {
      orderBy.push({ sortOrder: sortOrder });
      orderBy.push({ name: 'asc' }); // Orden secundario por nombre
    }

    // Calcular offset
    const skip = (page - 1) * limit;

    // Ejecutar consultas en paralelo
    const [categories, total] = await Promise.all([
      this.prisma.category.findMany({
        where,
        select: {
          ...CATEGORY_QUERIES.DEFAULT_SELECT,
          ...(includeChildren || includeProducts ? {
            _count: {
              select: {
                children: true,
                products: true,
              },
            },
          } : {}),
          ...(includeChildren ? {
            children: {
              select: CATEGORY_QUERIES.DEFAULT_SELECT,
              where: { isActive: true },
              orderBy: { sortOrder: 'asc' },
            },
          } : {}),
          parent: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.category.count({ where }),
    ]);

    // Transformar a DTOs de respuesta
    const categoryDtos = categories.map(category => ({
      ...category,
      childrenCount: category._count?.children || 0,
      productCount: category._count?.products || 0,
    }));

    return {
      categories: categoryDtos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(id: string, data: UpdateCategoryDto): Promise<Category> {
    try {
      return await this.prisma.category.update({
        where: { id },
        data: {
          ...(data.name && { name: data.name }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.image !== undefined && { image: data.image }),
          ...(data.parentId !== undefined && { parentId: data.parentId }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
          ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw CategoryErrorFactory.notFound(id);
        }
        if (error.code === 'P2002') {
          const target = error.meta?.target as string[];
          if (target?.includes('name')) {
            throw CategoryErrorFactory.nameExists(data.name || '');
          }
        }
        if (error.code === 'P2003') {
          throw CategoryErrorFactory.invalidParent(
            data.parentId || '',
            'Parent category does not exist'
          );
        }
      }
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.category.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw CategoryErrorFactory.notFound(id);
        }
        if (error.code === 'P2003') {
          // Verificar si es por productos o categorías hijas
          const [childrenCount, productCount] = await Promise.all([
            this.countChildren(id),
            this.countProducts(id),
          ]);
          
          if (childrenCount > 0) {
            throw CategoryErrorFactory.hasChildren(id, childrenCount);
          }
          if (productCount > 0) {
            throw CategoryErrorFactory.hasProducts(id, productCount);
          }
        }
      }
      throw error;
    }
  }

  // ============================================================================
  // CONSULTAS ESPECÍFICAS
  // ============================================================================

  async existsByName(name: string, excludeId?: string): Promise<boolean> {
    const where: Prisma.CategoryWhereInput = { name };
    if (excludeId) {
      where.NOT = { id: excludeId };
    }

    const count = await this.prisma.category.count({ where });
    return count > 0;
  }

  async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
    const where: Prisma.CategoryWhereInput = { slug };
    if (excludeId) {
      where.NOT = { id: excludeId };
    }

    const count = await this.prisma.category.count({ where });
    return count > 0;
  }

  async countProducts(categoryId: string): Promise<number> {
    return await this.prisma.product.count({
      where: { categoryId },
    });
  }

  async countChildren(categoryId: string): Promise<number> {
    return await this.prisma.category.count({
      where: { parentId: categoryId },
    });
  }

  // ============================================================================
  // CONSULTAS JERÁRQUICAS
  // ============================================================================

  async findRootCategories(includeChildren: boolean = false): Promise<CategoryWithRelations[]> {
    const categories = await this.prisma.category.findMany({
      where: { parentId: null },
      select: {
        ...CATEGORY_QUERIES.DEFAULT_SELECT,
        ...(includeChildren ? CATEGORY_QUERIES.WITH_RELATIONS : {}),
      },
      orderBy: [
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });

    return categories as CategoryWithRelations[];
  }

  async findChildren(parentId: string): Promise<Category[]> {
    return await this.prisma.category.findMany({
      where: { parentId },
      orderBy: [
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });
  }

  async findDescendants(parentId: string): Promise<Category[]> {
    // Usar consulta recursiva con CTE (Common Table Expression)
    const descendants = await this.prisma.$queryRaw<Category[]>`
      WITH RECURSIVE category_descendants AS (
        -- Caso base: hijos directos
        SELECT id, name, slug, description, image, parent_id, is_active, sort_order, created_at, updated_at
        FROM categories 
        WHERE parent_id = ${parentId}
        
        UNION ALL
        
        -- Caso recursivo: descendientes de los hijos
        SELECT c.id, c.name, c.slug, c.description, c.image, c.parent_id, c.is_active, c.sort_order, c.created_at, c.updated_at
        FROM categories c
        INNER JOIN category_descendants cd ON c.parent_id = cd.id
      )
      SELECT * FROM category_descendants
      ORDER BY sort_order ASC, name ASC
    `;

    return descendants;
  }

  async findAncestors(categoryId: string): Promise<Category[]> {
    // Usar consulta recursiva para obtener ancestros
    const ancestors = await this.prisma.$queryRaw<Category[]>`
      WITH RECURSIVE category_ancestors AS (
        -- Caso base: categoría actual
        SELECT id, name, slug, description, image, parent_id, is_active, sort_order, created_at, updated_at, 0 as level
        FROM categories 
        WHERE id = ${categoryId}
        
        UNION ALL
        
        -- Caso recursivo: padres de los ancestros
        SELECT c.id, c.name, c.slug, c.description, c.image, c.parent_id, c.is_active, c.sort_order, c.created_at, c.updated_at, ca.level + 1 as level
        FROM categories c
        INNER JOIN category_ancestors ca ON c.id = ca.parent_id
      )
      SELECT id, name, slug, description, image, parent_id, is_active, sort_order, created_at, updated_at
      FROM category_ancestors 
      WHERE level > 0
      ORDER BY level DESC
    `;

    return ancestors;
  }

  async findHierarchy(params?: CategoryHierarchyParams): Promise<CategoryTree[]> {
    const {
      maxDepth = CATEGORY_DEFAULTS.DEFAULT_MAX_DEPTH,
      includeInactive = false,
      includeProductCount = true,
    } = params || {};

    // Obtener todas las categorías con sus relaciones
    const categories = await this.prisma.category.findMany({
      where: includeInactive ? {} : { isActive: true },
      select: {
        ...CATEGORY_QUERIES.DEFAULT_SELECT,
        _count: includeProductCount ? {
          select: { products: true },
        } : undefined,
      },
      orderBy: [
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });

    // Construir árbol jerárquico
    return this.buildCategoryTree(categories, null, 0, maxDepth);
  }

  async findPath(categoryId: string): Promise<Category[]> {
    const ancestors = await this.findAncestors(categoryId);
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw CategoryErrorFactory.notFound(categoryId);
    }

    return [...ancestors, category];
  }

  async isDescendantOf(categoryId: string, ancestorId: string): Promise<boolean> {
    const descendants = await this.findDescendants(ancestorId);
    return descendants.some(desc => desc.id === categoryId);
  }

  // ============================================================================
  // OPERACIONES DE REORDENAMIENTO
  // ============================================================================

  async updateSortOrder(updates: Array<{ id: string; sortOrder: number }>): Promise<void> {
    await this.prisma.$transaction(
      updates.map(update =>
        this.prisma.category.update({
          where: { id: update.id },
          data: { sortOrder: update.sortOrder },
        })
      )
    );
  }

  async moveCategory(data: MoveCategoryDto): Promise<Category> {
    const { categoryId, newParentId, newSortOrder } = data;

    // Validar que no se mueva a sí mismo
    if (categoryId === newParentId) {
      throw CategoryErrorFactory.moveToSelf(categoryId);
    }

    // Validar que no se mueva a un descendiente
    if (newParentId && await this.isDescendantOf(newParentId, categoryId)) {
      throw CategoryErrorFactory.moveToDescendant(categoryId, newParentId);
    }

    return await this.prisma.category.update({
      where: { id: categoryId },
      data: {
        parentId: newParentId,
        ...(newSortOrder !== undefined && { sortOrder: newSortOrder }),
      },
    });
  }

  // ============================================================================
  // MÉTODOS AUXILIARES PRIVADOS
  // ============================================================================

  private buildCategoryTree(
    categories: any[],
    parentId: string | null,
    currentLevel: number,
    maxDepth: number
  ): CategoryTree[] {
    if (currentLevel >= maxDepth) {
      return [];
    }

    const children = categories
      .filter(cat => cat.parentId === parentId)
      .map(category => {
        const childCategories = this.buildCategoryTree(
          categories,
          category.id,
          currentLevel + 1,
          maxDepth
        );

        return {
          ...category,
          children: childCategories,
          level: currentLevel,
          hasChildren: childCategories.length > 0,
          productCount: category._count?.products || 0,
        } as CategoryTree;
      });

    return children;
  }
}