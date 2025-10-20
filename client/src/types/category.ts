/**
 * CATEGORY TYPES - Tipos de Categorías
 * 
 * Definiciones de tipos TypeScript para el sistema de categorías.
 * Sincronizado con el backend para type safety completo.
 */

// ============================================================================
// BASE CATEGORY TYPES
// ============================================================================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
  sortOrder: number;
  parentId: string | null;
  parent: Category | null;
  children: Category[];
  childrenCount: number;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryHierarchy extends Category {
  level: number;
  path: string[];
  hasChildren: boolean;
}

export interface CategoryTree extends Category {
  children: CategoryTree[];
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface CategoryListResponse {
  categories: Category[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CategoryHierarchyResponse {
  hierarchy: CategoryTree[];
  maxDepth: number;
}

export interface CategoryStatsResponse {
  totalCategories: number;
  activeCategories: number;
  rootCategories: number;
  maxDepth: number;
  categoriesWithProducts: number;
  categoriesWithChildren: number;
}

// ============================================================================
// FORM DATA TYPES
// ============================================================================

export interface CategoryFormData {
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  sortOrder?: number;
  parentId?: string | null;
}

export interface CreateCategoryData extends CategoryFormData {
  name: string;
}

export interface UpdateCategoryData extends Partial<CategoryFormData> {}

// ============================================================================
// FILTER & QUERY TYPES
// ============================================================================

export interface CategoryFilters {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  parentId?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt' | 'sortOrder';
  sortOrder?: 'asc' | 'desc';
}

export interface CategoryQueryParams extends CategoryFilters {
  includeChildren?: boolean;
  includeProducts?: boolean;
}

// ============================================================================
// UI STATE TYPES
// ============================================================================

export interface CategoryListState {
  categories: Category[];
  loading: boolean;
  error: string | null;
  filters: CategoryFilters;
  total: number;
  selectedCategories: string[];
}

export interface CategoryFormState {
  data: CategoryFormData;
  loading: boolean;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
}

// ============================================================================
// ACTION TYPES
// ============================================================================

export interface CategoryAction {
  type: 'view' | 'edit' | 'delete' | 'toggle' | 'move';
  category: Category;
}

export interface BulkCategoryAction {
  type: 'delete' | 'activate' | 'deactivate' | 'move';
  categoryIds: string[];
  targetParentId?: string;
}

// ============================================================================
// VALIDATION TYPES
// ============================================================================

export interface CategoryValidationError {
  field: string;
  message: string;
  code: string;
}

export interface CategoryValidationResult {
  isValid: boolean;
  errors: CategoryValidationError[];
}

// ============================================================================
// HIERARCHY TYPES
// ============================================================================

export interface CategoryPath {
  id: string;
  name: string;
  slug: string;
}

export interface CategoryBreadcrumb extends CategoryPath {
  url: string;
}

export interface MoveCategoryData {
  categoryId: string;
  newParentId: string | null;
  newSortOrder?: number;
}

// ============================================================================
// SEARCH TYPES
// ============================================================================

export interface CategorySearchResult extends Category {
  matchType: 'name' | 'description' | 'slug';
  relevanceScore: number;
}

export interface CategorySearchResponse {
  results: CategorySearchResult[];
  total: number;
  query: string;
  suggestions: string[];
}

// ============================================================================
// CACHE TYPES
// ============================================================================

export interface CategoryCacheEntry {
  data: Category | Category[];
  timestamp: number;
  key: string;
}

export interface CategoryCacheStats {
  hits: number;
  misses: number;
  hitRate: number;
  totalKeys: number;
}

// ============================================================================
// EVENT TYPES
// ============================================================================

export interface CategoryEvent {
  type: 'created' | 'updated' | 'deleted' | 'moved';
  category: Category;
  timestamp: string;
  userId?: string;
}

// ============================================================================
// EXPORT TYPES
// ============================================================================

export interface CategoryExportOptions {
  format: 'csv' | 'json' | 'xlsx';
  includeChildren: boolean;
  includeInactive: boolean;
  fields: string[];
}

export interface CategoryImportData {
  name: string;
  description?: string;
  parentName?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface CategoryImportResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    error: string;
    data: CategoryImportData;
  }>;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type CategoryStatus = 'active' | 'inactive';
export type CategorySortField = keyof Pick<Category, 'name' | 'createdAt' | 'updatedAt' | 'sortOrder'>;
export type SortDirection = 'asc' | 'desc';

// ============================================================================
// COMPONENT PROP TYPES
// ============================================================================

export interface CategoryListProps {
  categories: Category[];
  loading?: boolean;
  onEdit?: (category: Category) => void;
  onDelete?: (category: Category) => void;
  onToggleStatus?: (category: Category) => void;
  onSelect?: (categoryIds: string[]) => void;
  selectedIds?: string[];
  showActions?: boolean;
  showBulkActions?: boolean;
}

export interface CategoryFormProps {
  category?: Category;
  onSubmit: (data: CategoryFormData) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
  parentCategories?: Category[];
}

export interface CategoryTreeProps {
  categories: CategoryTree[];
  onSelect?: (category: Category) => void;
  onMove?: (data: MoveCategoryData) => void;
  selectedId?: string;
  expandedIds?: string[];
  onToggleExpand?: (id: string) => void;
}