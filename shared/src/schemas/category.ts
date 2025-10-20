/**
 * CATEGORY SCHEMAS - Validación y Tipos con Zod
 * 
 * PROPÓSITO:
 * - Definir reglas de validación para datos de categorías
 * - Generar tipos TypeScript automáticamente
 * - Compartir validaciones entre frontend y backend
 * - Implementar Single Source of Truth para tipos
 * 
 * PATRÓN: Schema-First Development
 * - Definir schema una vez
 * - Usar en validación de API (backend)
 * - Usar en validación de formularios (frontend)
 * - Generar tipos TypeScript automáticamente
 * 
 * VENTAJAS DEL MONOREPO:
 * - Mismas reglas en cliente y servidor
 * - Cambios automáticos en ambos lados
 * - Type safety end-to-end
 */

import { z } from 'zod';

/**
 * SCHEMA PARA CREAR CATEGORÍA CON JERARQUÍA
 * 
 * REGLAS DE NEGOCIO ACTUALIZADAS:
 * - name: Requerido, 2-100 caracteres, solo caracteres válidos
 * - description: Opcional, máximo 1000 caracteres
 * - image: Opcional, URL válida, máximo 500 caracteres
 * - parentId: Opcional, ID de categoría padre válido
 * - isActive: Opcional, booleano (default: true)
 * - sortOrder: Opcional, número entero no negativo
 * 
 * VALIDACIONES ZOD AVANZADAS:
 * - Patrones regex para validar formato
 * - Transformaciones automáticas
 * - Validaciones condicionales
 * - Mensajes de error específicos
 */
export const createCategorySchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .regex(/^[a-zA-Z0-9\s\-'&.()]+$/, 'Name contains invalid characters')
    .trim()
    .transform(val => val.replace(/\s+/g, ' ')), // Normalizar espacios múltiples

  description: z.string()
    .max(1000, 'Description cannot exceed 1000 characters')
    .trim()
    .optional()
    .or(z.literal('')), // Permitir string vacío que se convierte a undefined

  image: z.string()
    .url('Image must be a valid URL')
    .max(500, 'Image URL cannot exceed 500 characters')
    .optional()
    .or(z.literal('')), // Permitir string vacío

  parentId: z.string()
    .min(1, 'Parent ID cannot be empty')
    .optional()
    .nullable(), // Permitir null explícitamente

  isActive: z.boolean()
    .default(true)
    .optional(),

  sortOrder: z.number()
    .int('Sort order must be an integer')
    .min(0, 'Sort order cannot be negative')
    .max(9999, 'Sort order cannot exceed 9999')
    .default(0)
    .optional(),
}).transform(data => ({
  ...data,
  // Convertir strings vacíos a undefined
  description: data.description === '' ? undefined : data.description,
  image: data.image === '' ? undefined : data.image,
}));

/**
 * SCHEMA PARA ACTUALIZAR CATEGORÍA
 * 
 * PATRÓN: Partial Update Mejorado
 * - Todos los campos opcionales excepto validaciones específicas
 * - Permite actualizar solo campos necesarios
 * - Mantiene validaciones cuando los campos están presentes
 * - Manejo especial para campos que pueden ser null
 */
export const updateCategorySchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .regex(/^[a-zA-Z0-9\s\-'&.()]+$/, 'Name contains invalid characters')
    .trim()
    .transform(val => val.replace(/\s+/g, ' '))
    .optional(),

  description: z.string()
    .max(1000, 'Description cannot exceed 1000 characters')
    .trim()
    .optional()
    .nullable(), // Permitir null para limpiar descripción

  image: z.string()
    .url('Image must be a valid URL')
    .max(500, 'Image URL cannot exceed 500 characters')
    .optional()
    .nullable(), // Permitir null para limpiar imagen

  parentId: z.string()
    .min(1, 'Parent ID cannot be empty')
    .optional()
    .nullable(), // Permitir null para mover a raíz

  isActive: z.boolean()
    .optional(),

  sortOrder: z.number()
    .int('Sort order must be an integer')
    .min(0, 'Sort order cannot be negative')
    .max(9999, 'Sort order cannot exceed 9999')
    .optional(),
}).transform(data => ({
  ...data,
  // Convertir strings vacíos a null para campos opcionales
  description: data.description === '' ? null : data.description,
  image: data.image === '' ? null : data.image,
}));

/**
 * SCHEMA PARA VALIDAR ID DE CATEGORÍA
 */
export const categoryIdSchema = z.object({
  id: z.string()
    .min(1, 'Category ID is required')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid category ID format'),
});

/**
 * SCHEMA PARA VALIDAR SLUG DE CATEGORÍA
 */
export const categorySlugSchema = z.object({
  slug: z.string()
    .min(1, 'Category slug is required')
    .max(120, 'Slug cannot exceed 120 characters')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format')
    .refine(
      (slug) => !['admin', 'api', 'www', 'root', 'new', 'edit', 'delete'].includes(slug),
      'This slug is reserved and cannot be used'
    ),
});

/**
 * SCHEMA PARA PARÁMETROS DE CONSULTA DE CATEGORÍAS
 */
export const categoryQuerySchema = z.object({
  page: z.coerce.number()
    .int('Page must be an integer')
    .min(1, 'Page must be greater than 0')
    .default(1)
    .optional(),

  limit: z.coerce.number()
    .int('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit must be at most 100')
    .default(20)
    .optional(),

  search: z.string()
    .min(1, 'Search term cannot be empty')
    .max(100, 'Search term too long')
    .trim()
    .optional(),

  parentId: z.string()
    .min(1)
    .optional()
    .or(z.literal('root')), // Permitir 'root' para categorías principales

  isActive: z.coerce.boolean()
    .optional(),

  sortBy: z.enum(['name', 'createdAt', 'sortOrder'])
    .default('sortOrder')
    .optional(),

  sortOrder: z.enum(['asc', 'desc'])
    .default('asc')
    .optional(),

  includeChildren: z.coerce.boolean()
    .default(false)
    .optional(),

  includeProducts: z.coerce.boolean()
    .default(false)
    .optional(),
});

/**
 * SCHEMA PARA PARÁMETROS DE JERARQUÍA
 */
export const categoryHierarchyQuerySchema = z.object({
  maxDepth: z.coerce.number()
    .int('maxDepth must be an integer')
    .min(1, 'maxDepth must be at least 1')
    .max(10, 'maxDepth must be at most 10')
    .default(3)
    .optional(),

  includeInactive: z.coerce.boolean()
    .default(false)
    .optional(),

  includeProductCount: z.coerce.boolean()
    .default(true)
    .optional(),
});

/**
 * SCHEMA PARA MOVER CATEGORÍA
 */
export const moveCategorySchema = z.object({
  categoryId: z.string()
    .min(1, 'Category ID is required'),

  newParentId: z.string()
    .min(1, 'Parent ID cannot be empty')
    .optional()
    .nullable(),

  newSortOrder: z.number()
    .int('Sort order must be an integer')
    .min(0, 'Sort order cannot be negative')
    .max(9999, 'Sort order cannot exceed 9999')
    .optional(),
});

/**
 * SCHEMA PARA REORDENAR CATEGORÍAS
 */
export const reorderCategoriesSchema = z.object({
  parentId: z.string()
    .min(1)
    .optional()
    .nullable(),

  orderedIds: z.array(z.string().min(1, 'Category ID cannot be empty'))
    .min(1, 'At least one category ID is required')
    .max(100, 'Cannot reorder more than 100 categories at once'),
});

/**
 * SCHEMA PARA VALIDACIÓN DE SLUG PERSONALIZADO
 */
export const customSlugSchema = z.object({
  name: z.string()
    .min(2, 'Name is required for slug generation')
    .max(100, 'Name too long'),

  customSlug: z.string()
    .min(1, 'Custom slug cannot be empty')
    .max(120, 'Slug cannot exceed 120 characters')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format')
    .optional(),
});

/**
 * TIPOS TYPESCRIPT INFERIDOS AUTOMÁTICAMENTE
 * 
 * Todos los tipos se generan automáticamente desde los esquemas Zod.
 * Esto garantiza que los tipos siempre estén sincronizados con las validaciones.
 */

// Tipos principales para operaciones CRUD
export type CreateCategoryDto = z.infer<typeof createCategorySchema>;
export type UpdateCategoryDto = z.infer<typeof updateCategorySchema>;

// Tipos para identificadores
export type CategoryId = z.infer<typeof categoryIdSchema>;
export type CategorySlug = z.infer<typeof categorySlugSchema>;

// Tipos para consultas
export type CategoryQueryParams = z.infer<typeof categoryQuerySchema>;
export type CategoryHierarchyQueryParams = z.infer<typeof categoryHierarchyQuerySchema>;

// Tipos para operaciones especiales
export type MoveCategoryDto = z.infer<typeof moveCategorySchema>;
export type ReorderCategoriesDto = z.infer<typeof reorderCategoriesSchema>;
export type CustomSlugDto = z.infer<typeof customSlugSchema>;

/**
 * TIPOS PARA RESPUESTAS (sin validación Zod, solo TypeScript)
 * 
 * Estos tipos definen la estructura de las respuestas de la API.
 * No necesitan validación Zod porque son generados por el servidor.
 */
export interface CategoryResponseDto {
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
  parent?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  childrenCount: number;
  productCount: number;
}

export interface CategoryListResponseDto {
  categories: CategoryResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CategoryTreeDto extends CategoryResponseDto {
  children: CategoryTreeDto[];
  level: number;
  hasChildren: boolean;
}

export interface CategoryStatsDto {
  totalCategories: number;
  activeCategories: number;
  rootCategories: number;
  maxDepth: number;
  categoriesWithProducts: number;
  categoriesWithChildren: number;
}

/**
 * EJEMPLOS DE USO ACTUALIZADOS:
 * 
 * 1. BACKEND - Rutas con validación completa:
 * ```typescript
 * router.post('/', 
 *   validateRequest({ body: createCategorySchema }), 
 *   categoryController.create
 * );
 * 
 * router.get('/', 
 *   validateRequest({ query: categoryQuerySchema }), 
 *   categoryController.list
 * );
 * 
 * router.put('/:id/move', 
 *   validateRequest({ 
 *     params: categoryIdSchema, 
 *     body: moveCategorySchema 
 *   }), 
 *   categoryController.move
 * );
 * ```
 * 
 * 2. BACKEND - Controller con tipos automáticos:
 * ```typescript
 * async createCategory(req: Request, res: Response) {
 *   const categoryData: CreateCategoryDto = req.body; // Tipado y validado
 *   const result = await categoryService.createCategory(categoryData);
 *   res.json(result);
 * }
 * 
 * async listCategories(req: Request, res: Response) {
 *   const params: CategoryQueryParams = req.query; // Tipado y transformado
 *   const result = await categoryService.getCategories(params);
 *   res.json(result);
 * }
 * ```
 * 
 * 3. FRONTEND - Formulario jerárquico con React Hook Form:
 * ```typescript
 * const form = useForm<CreateCategoryDto>({
 *   resolver: zodResolver(createCategorySchema),
 *   defaultValues: {
 *     isActive: true,
 *     sortOrder: 0
 *   }
 * });
 * 
 * // Validación en tiempo real
 * const { errors } = form.formState;
 * ```
 * 
 * 4. FRONTEND - Validación de consultas:
 * ```typescript
 * const queryParams = categoryQuerySchema.parse({
 *   page: '1',
 *   limit: '20',
 *   parentId: 'root',
 *   isActive: 'true'
 * }); // Tipos transformados automáticamente
 * ```
 * 
 * 5. FRONTEND - Manejo de jerarquías:
 * ```typescript
 * const moveData: MoveCategoryDto = {
 *   categoryId: 'cat-123',
 *   newParentId: 'parent-456',
 *   newSortOrder: 10
 * };
 * 
 * const result = moveCategorySchema.safeParse(moveData);
 * if (result.success) {
 *   await api.moveCategory(result.data);
 * }
 * ```
 */

/**
 * CONCEPTOS CLAVE PARA ENTREVISTAS:
 * 
 * 1. SCHEMA-FIRST DEVELOPMENT:
 *    - Definir contratos de datos primero
 *    - Generar tipos automáticamente
 *    - Validación runtime + compile time
 * 
 * 2. ZOD FEATURES:
 *    - Runtime validation
 *    - Type inference
 *    - Transformations (.trim(), .transform())
 *    - Composition (.partial(), .pick(), .omit())
 *    - Custom error messages
 * 
 * 3. MONOREPO BENEFITS:
 *    - Shared schemas between packages
 *    - Single source of truth
 *    - Automatic type propagation
 *    - Consistent validation rules
 * 
 * 4. TYPE SAFETY:
 *    - No manual type definitions
 *    - Types always in sync with validation
 *    - Compile-time errors for mismatches
 * 
 * 5. VALIDATION STRATEGIES:
 *    - parse() - throws on error
 *    - safeParse() - returns result object
 *    - parseAsync() - for async validations
 * 
 * 6. SCHEMA COMPOSITION:
 *    - .partial() - make all fields optional
 *    - .pick() - select specific fields
 *    - .omit() - exclude specific fields
 *    - .extend() - add new fields
 */