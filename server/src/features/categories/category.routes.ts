/**
 * CATEGORY ROUTES - Definición Completa de Endpoints HTTP
 * 
 * Rutas completas para todas las operaciones de categorías con jerarquía.
 * Incluye endpoints públicos, administrativos y de utilidad.
 */

import { Router } from 'express';
import { categoryController } from './category.controller.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  categoryCacheMiddleware,
  conditionalCacheMiddleware,
  staticCacheHeaders,
} from '../../middlewares/cache.middleware.js';
import {
  publicCategoryMiddleware,
  adminCategoryMiddleware,
  writeCategoryMiddleware,
  utilityCategoryMiddleware,
  auditCategoryOperation,
  categorySecurityHeaders,
  validateInactiveAccess,
  sanitizeQueryParams,
} from './category.middleware.js';
import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  categorySlugSchema,
  categoryQuerySchema,
  categoryHierarchyQuerySchema,
  moveCategorySchema,
  reorderCategoriesSchema,
} from '../../../../shared/src/schemas/category.js';

// Routers separados para diferentes tipos de endpoints
const publicRouter = Router();
const adminRouter = Router();

// ============================================================================
// RUTAS PÚBLICAS - /api/categories
// ============================================================================

/**
 * GET /api/categories
 * Listar categorías públicas (solo activas)
 */
publicRouter.get('/',
  categorySecurityHeaders,
  categoryCacheMiddleware(300), // 5 minutos
  ...publicCategoryMiddleware,
  sanitizeQueryParams,
  validateRequest({ query: categoryQuerySchema }),
  categoryController.getPublicCategories.bind(categoryController)
);

/**
 * GET /api/categories/hierarchy
 * Obtener jerarquía pública de categorías
 */
publicRouter.get('/hierarchy',
  categorySecurityHeaders,
  categoryCacheMiddleware(900), // 15 minutos para jerarquía
  ...publicCategoryMiddleware,
  sanitizeQueryParams,
  validateRequest({ query: categoryHierarchyQuerySchema }),
  categoryController.getPublicHierarchy.bind(categoryController)
);

/**
 * GET /api/categories/:slug
 * Obtener categoría pública por slug
 */
publicRouter.get('/:slug',
  categorySecurityHeaders,
  categoryCacheMiddleware(600), // 10 minutos para categorías individuales
  ...publicCategoryMiddleware,
  validateRequest({ params: categorySlugSchema }),
  categoryController.getPublicCategoryBySlug.bind(categoryController)
);

// ============================================================================
// RUTAS ADMINISTRATIVAS - /api/admin/categories
// ============================================================================

/**
 * GET /api/admin/categories
 * Listar todas las categorías con filtros y paginación
 */
adminRouter.get('/',
  categorySecurityHeaders,
  ...adminCategoryMiddleware,
  validateInactiveAccess,
  validateRequest({ query: categoryQuerySchema }),
  auditCategoryOperation('LIST'),
  categoryController.getCategories.bind(categoryController)
);

/**
 * POST /api/admin/categories
 * Crear nueva categoría
 */
adminRouter.post('/',
  categorySecurityHeaders,
  ...writeCategoryMiddleware,
  validateRequest({ body: createCategorySchema }),
  auditCategoryOperation('CREATE'),
  categoryController.createCategory.bind(categoryController)
);

/**
 * GET /api/admin/categories/hierarchy
 * Obtener árbol completo de categorías (incluye inactivas)
 */
adminRouter.get('/hierarchy',
  categorySecurityHeaders,
  ...adminCategoryMiddleware,
  validateInactiveAccess,
  validateRequest({ query: categoryHierarchyQuerySchema }),
  auditCategoryOperation('HIERARCHY'),
  categoryController.getCategoryHierarchy.bind(categoryController)
);

/**
 * GET /api/admin/categories/stats
 * Obtener estadísticas de categorías
 */
adminRouter.get('/stats',
  categorySecurityHeaders,
  ...adminCategoryMiddleware,
  auditCategoryOperation('STATS'),
  categoryController.getCategoryStats.bind(categoryController)
);

/**
 * GET /api/admin/categories/cache/stats
 * Obtener estadísticas del cache
 */
adminRouter.get('/cache/stats',
  categorySecurityHeaders,
  ...adminCategoryMiddleware,
  auditCategoryOperation('CACHE_STATS'),
  async (req, res) => {
    const { categoryCacheController } = await import('./category.cache-controller.js');
    return categoryCacheController.getCacheStats(req, res);
  }
);

/**
 * POST /api/admin/categories/cache/clear
 * Limpiar cache de categorías
 */
adminRouter.post('/cache/clear',
  categorySecurityHeaders,
  ...writeCategoryMiddleware,
  auditCategoryOperation('CACHE_CLEAR'),
  async (req, res) => {
    const { categoryCacheController } = await import('./category.cache-controller.js');
    return categoryCacheController.clearCache(req, res);
  }
);

/**
 * GET /api/admin/categories/cache/health
 * Verificar salud del cache
 */
adminRouter.get('/cache/health',
  categorySecurityHeaders,
  ...adminCategoryMiddleware,
  auditCategoryOperation('CACHE_HEALTH'),
  async (req, res) => {
    const { categoryCacheController } = await import('./category.cache-controller.js');
    return categoryCacheController.getCacheHealth(req, res);
  }
);

/**
 * POST /api/admin/categories/validate-hierarchy
 * Validar integridad de la jerarquía
 */
adminRouter.post('/validate-hierarchy',
  categorySecurityHeaders,
  ...utilityCategoryMiddleware,
  auditCategoryOperation('VALIDATE'),
  categoryController.validateHierarchy.bind(categoryController)
);

/**
 * POST /api/admin/categories/generate-slug
 * Generar slug único para un nombre
 */
adminRouter.post('/generate-slug',
  categorySecurityHeaders,
  ...utilityCategoryMiddleware,
  auditCategoryOperation('GENERATE_SLUG'),
  categoryController.generateSlug.bind(categoryController)
);

/**
 * PUT /api/admin/categories/reorder
 * Reordenar múltiples categorías
 */
adminRouter.put('/reorder',
  categorySecurityHeaders,
  ...writeCategoryMiddleware,
  validateRequest({ body: reorderCategoriesSchema }),
  auditCategoryOperation('REORDER'),
  categoryController.reorderCategories.bind(categoryController)
);

/**
 * GET /api/admin/categories/:id
 * Obtener categoría por ID
 */
adminRouter.get('/:id',
  categorySecurityHeaders,
  ...adminCategoryMiddleware,
  validateRequest({ params: categoryIdSchema }),
  auditCategoryOperation('GET'),
  categoryController.getCategoryById.bind(categoryController)
);

/**
 * PUT /api/admin/categories/:id
 * Actualizar categoría existente
 */
adminRouter.put('/:id',
  categorySecurityHeaders,
  ...writeCategoryMiddleware,
  validateRequest({ params: categoryIdSchema, body: updateCategorySchema }),
  auditCategoryOperation('UPDATE'),
  categoryController.updateCategory.bind(categoryController)
);

/**
 * DELETE /api/admin/categories/:id
 * Eliminar categoría
 */
adminRouter.delete('/:id',
  categorySecurityHeaders,
  ...writeCategoryMiddleware,
  validateRequest({ params: categoryIdSchema }),
  auditCategoryOperation('DELETE'),
  categoryController.deleteCategory.bind(categoryController)
);

/**
 * GET /api/admin/categories/:id/path
 * Obtener ruta completa (breadcrumb) de una categoría
 */
adminRouter.get('/:id/path',
  categorySecurityHeaders,
  ...adminCategoryMiddleware,
  validateRequest({ params: categoryIdSchema }),
  auditCategoryOperation('PATH'),
  categoryController.getCategoryPath.bind(categoryController)
);

/**
 * PUT /api/admin/categories/:id/move
 * Mover categoría en la jerarquía
 */
adminRouter.put('/:id/move',
  categorySecurityHeaders,
  ...writeCategoryMiddleware,
  validateRequest({ params: categoryIdSchema, body: moveCategorySchema }),
  auditCategoryOperation('MOVE'),
  categoryController.moveCategory.bind(categoryController)
);

// ============================================================================
// EXPORTACIONES
// ============================================================================

export { publicRouter as categoryPublicRoutes };
export { adminRouter as categoryAdminRoutes };

// Router principal que combina ambos (para compatibilidad)
const mainRouter = Router();
mainRouter.use('/', publicRouter);
mainRouter.use('/admin', adminRouter);

export default mainRouter;

/**
 * CONCEPTOS CLAVE IMPLEMENTADOS:
 * 
 * 1. API ARCHITECTURE PATTERNS:
 *    - Separación clara entre rutas públicas y administrativas
 *    - Routers modulares para diferentes contextos
 *    - Composición de routers para flexibilidad
 * 
 * 2. RESTful API DESIGN:
 *    - Recursos jerárquicos (/categories/:id/path, /categories/:id/move)
 *    - Verbos HTTP semánticamente correctos
 *    - Endpoints de utilidad para operaciones especiales
 *    - Consistencia en estructura de URLs
 * 
 * 3. VALIDATION STRATEGY:
 *    - Validación exhaustiva con esquemas Zod compartidos
 *    - Validación de params, query y body según endpoint
 *    - Fail-fast approach con middleware de validación
 * 
 * 4. SECURITY BY DESIGN:
 *    - Rutas públicas: Solo lectura, datos filtrados
 *    - Rutas admin: Operaciones completas (TODO: auth middleware)
 *    - Principio de menor privilegio aplicado
 * 
 * 5. HIERARCHICAL OPERATIONS:
 *    - Endpoints específicos para operaciones de árbol
 *    - Movimiento y reordenamiento de categorías
 *    - Navegación por breadcrumb/path
 *    - Validación de integridad jerárquica
 * 
 * 6. DEVELOPER EXPERIENCE:
 *    - Rutas bien documentadas con propósito claro
 *    - Validaciones explícitas y comprensibles
 *    - Separación lógica de responsabilidades
 *    - Exportaciones flexibles para diferentes usos
 * 
 * 7. SCALABILITY CONSIDERATIONS:
 *    - Routers modulares fáciles de extender
 *    - Middleware reutilizable entre endpoints
 *    - Estructura preparada para autenticación/autorización
 *    - Endpoints de utilidad para operaciones batch
 */