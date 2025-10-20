/**
 * CATEGORY LIST COMPONENT - Jony Ive Inspired
 * 
 * Lista de categorías con diseño elegante y microinteracciones fluidas.
 * Experiencia de usuario optimizada con navegación intuitiva.
 */

import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  FunnelIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
} from '@heroicons/react/24/outline';

import { 
  Card, 
  Button, 
  IconButton,
  Table, 
  TableAvatarCell, 
  TableStatusCell, 
  TableActionsCell,
  EmptyState,
  Loading,
} from '../ui';

import { useCategories } from '../../hooks/useCategories';
import { getCategoryImageUrl } from '../../services/categories.api';
import type { Category, CategoryFilters } from '../../types/category';
import { cn } from '../../utils/cn';

// ============================================================================
// TYPES
// ============================================================================

interface CategoryListProps {
  onCreateCategory?: () => void;
  onEditCategory?: (category: Category) => void;
  onViewCategory?: (category: Category) => void;
  className?: string;
  // Opcional: recibir datos del hook para evitar múltiples llamadas
  categoriesData?: ReturnType<typeof useCategories>;
}

// ============================================================================
// CATEGORY LIST COMPONENT
// ============================================================================

export function CategoryList({
  onCreateCategory,
  onEditCategory,
  onViewCategory,
  className,
  categoriesData,
}: CategoryListProps) {
  // ============================================================================
  // STATE & HOOKS
  // ============================================================================

  // Siempre llamar al hook (regla de React)
  const localHook = useCategories({ autoFetch: false });
  
  // Usar datos proporcionados o el hook local
  const hookData = categoriesData || localHook;
  
  const {
    categories,
    total,
    loading,
    error,
    filters,
    setFilters,
    deleteCategory,
    updateCategory,
  } = hookData;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // ============================================================================
  // MEMOIZED VALUES
  // ============================================================================

  const tableColumns = useMemo(() => [
    {
      key: 'category',
      title: 'Categoría',
      render: (_, category: Category) => (
        <TableAvatarCell
          src={getCategoryImageUrl(category) || undefined}
          name={category.name}
          subtitle={category.description || `Slug: ${category.slug}`}
        />
      ),
      sortable: true,
      width: '40%',
    },
    {
      key: 'status',
      title: 'Estado',
      render: (_, category: Category) => (
        <TableStatusCell
          status={category.isActive ? 'active' : 'inactive'}
        />
      ),
      sortable: true,
      align: 'center' as const,
      width: '15%',
    },
    {
      key: 'hierarchy',
      title: 'Jerarquía',
      render: (_, category: Category) => (
        <div className="text-sm">
          <div className="font-medium text-gray-900">
            {category.parent ? category.parent.name : 'Raíz'}
          </div>
          <div className="text-gray-500">
            {category.childrenCount} subcategorías
          </div>
        </div>
      ),
      width: '20%',
    },
    {
      key: 'products',
      title: 'Productos',
      render: (_, category: Category) => (
        <div className="text-center">
          <span className="text-lg font-semibold text-gray-900">
            {category.productCount}
          </span>
        </div>
      ),
      align: 'center' as const,
      width: '10%',
    },
    {
      key: 'actions',
      title: '',
      render: (_, category: Category) => (
        <CategoryActions
          category={category}
          onEdit={onEditCategory}
          onView={onViewCategory}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDeleteCategory}
        />
      ),
      width: '15%',
    },
  ], [onEditCategory, onViewCategory]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setFilters({ search: query, page: 1 });
  }, [setFilters]);

  const handleFilterChange = useCallback((newFilters: Partial<CategoryFilters>) => {
    setFilters(newFilters);
  }, [setFilters]);

  const handleSort = useCallback((key: string, direction: 'asc' | 'desc') => {
    setFilters({ 
      sortBy: key as CategoryFilters['sortBy'], 
      sortOrder: direction,
      page: 1,
    });
  }, [setFilters]);

  const handleToggleStatus = useCallback(async (category: Category) => {
    await updateCategory(category.id, { isActive: !category.isActive });
  }, [updateCategory]);

  const handleDeleteCategory = useCallback(async (category: Category) => {
    if (window.confirm(`¿Estás seguro de eliminar la categoría "${category.name}"?`)) {
      await deleteCategory(category.id);
    }
  }, [deleteCategory]);

  const handleBulkAction = useCallback((action: string) => {
    // TODO: Implementar acciones en lote
    console.log('Bulk action:', action, selectedIds);
  }, [selectedIds]);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const renderHeader = () => (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between mb-8"
    >
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Categorías
        </h1>
        <p className="text-gray-600 mt-1">
          Gestiona las categorías de productos de tu tienda
        </p>
      </div>

      {onCreateCategory && (
        <Button
          onClick={onCreateCategory}
          icon={<PlusIcon className="h-5 w-5" />}
          className="shadow-lg"
        >
          Nueva Categoría
        </Button>
      )}
    </motion.div>
  );

  const renderFilters = () => (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card padding="md" className="bg-gray-50/50">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <SearchBox
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Buscar categorías..."
            />
          </div>

          {/* Status Filter */}
          <div className="sm:w-48">
            <StatusFilter
              value={filters.isActive}
              onChange={(isActive) => handleFilterChange({ isActive, page: 1 })}
            />
          </div>

          {/* More Filters Toggle */}
          <IconButton
            icon={<FunnelIcon className="h-5 w-5" />}
            variant={showFilters ? 'primary' : 'secondary'}
            onClick={() => setShowFilters(!showFilters)}
            aria-label="Más filtros"
          />
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-gray-200"
            >
              <AdvancedFilters
                filters={filters}
                onChange={handleFilterChange}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );

  const renderBulkActions = () => {
    if (selectedIds.length === 0) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <Card padding="sm" className="bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900">
              {selectedIds.length} categorías seleccionadas
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleBulkAction('activate')}
              >
                Activar
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleBulkAction('deactivate')}
              >
                Desactivar
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleBulkAction('delete')}
              >
                Eliminar
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  const renderContent = () => {
    if (loading && categories.length === 0) {
      return (
        <Card>
          <Loading size="lg" className="mx-auto my-12" />
        </Card>
      );
    }

    if (error) {
      return (
        <EmptyState
          type="error"
          title="Error al cargar"
          message={error}
          action={{
            label: 'Reintentar',
            onClick: () => window.location.reload(),
          }}
        />
      );
    }

    if (categories.length === 0) {
      return (
        <EmptyState
          type="create"
          title="No hay categorías"
          message="Comienza creando tu primera categoría de productos."
          action={onCreateCategory ? {
            label: 'Crear Categoría',
            onClick: onCreateCategory,
          } : undefined}
        />
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="overflow-hidden">
          <Table
            columns={tableColumns}
            data={categories}
            loading={loading}
            onSort={handleSort}
            sortKey={filters.sortBy}
            sortDirection={filters.sortOrder}
          />
        </Card>

        {/* Pagination */}
        {total > filters.limit && (
          <div className="mt-6 flex justify-center">
            <CategoryPagination
              current={filters.page}
              total={total}
              pageSize={filters.limit}
              onChange={(page) => handleFilterChange({ page })}
            />
          </div>
        )}
      </motion.div>
    );
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className={cn('space-y-6', className)}>
      {renderHeader()}
      {renderFilters()}
      {renderBulkActions()}
      {renderContent()}
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface CategoryActionsProps {
  category: Category;
  onEdit?: (category: Category) => void;
  onView?: (category: Category) => void;
  onToggleStatus?: (category: Category) => void;
  onDelete?: (category: Category) => void;
}

function CategoryActions({
  category,
  onEdit,
  onView,
  onToggleStatus,
  onDelete,
}: CategoryActionsProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <TableActionsCell>
      <div className="relative">
        <IconButton
          icon={<EllipsisVerticalIcon className="h-5 w-5" />}
          variant="tertiary"
          size="sm"
          onClick={() => setShowMenu(!showMenu)}
          aria-label="Acciones"
        />

        <AnimatePresence>
          {showMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
            >
              {onView && (
                <ActionMenuItem
                  icon={<EyeIcon className="h-4 w-4" />}
                  label="Ver detalles"
                  onClick={() => {
                    onView(category);
                    setShowMenu(false);
                  }}
                />
              )}
              
              {onEdit && (
                <ActionMenuItem
                  icon={<PencilIcon className="h-4 w-4" />}
                  label="Editar"
                  onClick={() => {
                    onEdit(category);
                    setShowMenu(false);
                  }}
                />
              )}
              
              {onToggleStatus && (
                <ActionMenuItem
                  icon={category.isActive ? 
                    <EyeSlashIcon className="h-4 w-4" /> : 
                    <EyeIcon className="h-4 w-4" />
                  }
                  label={category.isActive ? 'Desactivar' : 'Activar'}
                  onClick={() => {
                    onToggleStatus(category);
                    setShowMenu(false);
                  }}
                />
              )}
              
              {onDelete && (
                <>
                  <div className="border-t border-gray-100 my-1" />
                  <ActionMenuItem
                    icon={<TrashIcon className="h-4 w-4" />}
                    label="Eliminar"
                    onClick={() => {
                      onDelete(category);
                      setShowMenu(false);
                    }}
                    variant="danger"
                  />
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TableActionsCell>
  );
}

interface ActionMenuItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'danger';
}

function ActionMenuItem({ icon, label, onClick, variant = 'default' }: ActionMenuItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors',
        variant === 'default' && 'text-gray-700 hover:bg-gray-50',
        variant === 'danger' && 'text-red-600 hover:bg-red-50',
      )}
    >
      {icon}
      {label}
    </button>
  );
}

// Placeholder components - estos se implementarán en archivos separados
function SearchBox({ value, onChange, placeholder }: any) {
  return (
    <div className="relative">
      <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
}

function StatusFilter({ value, onChange }: any) {
  return (
    <select
      value={value === undefined ? '' : value.toString()}
      onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value === 'true')}
      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    >
      <option value="">Todos los estados</option>
      <option value="true">Activas</option>
      <option value="false">Inactivas</option>
    </select>
  );
}

function AdvancedFilters({ filters, onChange }: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Ordenar por
        </label>
        <select
          value={filters.sortBy}
          onChange={(e) => onChange({ sortBy: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="name">Nombre</option>
          <option value="createdAt">Fecha de creación</option>
          <option value="updatedAt">Última actualización</option>
          <option value="sortOrder">Orden personalizado</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Dirección
        </label>
        <select
          value={filters.sortOrder}
          onChange={(e) => onChange({ sortOrder: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="asc">Ascendente</option>
          <option value="desc">Descendente</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Elementos por página
        </label>
        <select
          value={filters.limit}
          onChange={(e) => onChange({ limit: parseInt(e.target.value), page: 1 })}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="10">10</option>
          <option value="25">25</option>
          <option value="50">50</option>
          <option value="100">100</option>
        </select>
      </div>
    </div>
  );
}

function CategoryPagination({ current, total, pageSize, onChange }: any) {
  const totalPages = Math.ceil(total / pageSize);
  
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        disabled={current <= 1}
        onClick={() => onChange(current - 1)}
      >
        Anterior
      </Button>
      
      <span className="px-4 py-2 text-sm text-gray-600">
        Página {current} de {totalPages}
      </span>
      
      <Button
        variant="secondary"
        size="sm"
        disabled={current >= totalPages}
        onClick={() => onChange(current + 1)}
      >
        Siguiente
      </Button>
    </div>
  );
}