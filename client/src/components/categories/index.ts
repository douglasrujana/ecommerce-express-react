/**
 * CATEGORY COMPONENTS INDEX - Exportaciones de Componentes Desacoplados
 * 
 * Punto de entrada para todos los componentes de categorías.
 * Facilita la importación y mantiene la organización.
 */

// Componentes principales
export { default as CategoryNavigation } from './CategoryNavigation';
export { default as CategoryPage } from './CategoryPage';
export { default as CategoryList } from './CategoryList';

// Re-exportar tipos si es necesario
export type { CategoryNavigationItem, CategoryPageData } from '../services/categories.api';

// Hooks relacionados
export {
  usePublicCategories,
  usePublicCategoryHierarchy,
  useCategoryBySlug,
  useCategoryPageData,
  useCategoryNavigation,
  useCategorySearch,
  useCategoryCache,
  useCategoryPrefetch,
  useCategoryBreadcrumbs,
} from '../hooks/useCategories';

// API services
export {
  categoriesApi,
  publicCategoriesApi,
  adminCategoriesApi,
} from '../services/categories.api';