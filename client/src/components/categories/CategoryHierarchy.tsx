/**
 * CATEGORY HIERARCHY COMPONENT - Jony Ive Inspired
 * 
 * Vista de árbol jerárquico con drag & drop elegante.
 * Microinteracciones fluidas y navegación intuitiva.
 */

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { 
  ChevronRightIcon,
  ChevronDownIcon,
  EllipsisHorizontalIcon,
  PlusIcon,
  EyeIcon,
  EyeSlashIcon,
  PencilIcon,
  TrashIcon,
  ArrowsUpDownIcon,
} from '@heroicons/react/24/outline';

import { Card, IconButton, Button } from '../ui';
import { useCategoryHierarchy } from '../../hooks/useCategories';
import { getCategoryImageUrl } from '../../services/categories.api';
import type { Category, CategoryTree, MoveCategoryData } from '../../types/category';
import { cn } from '../../utils/cn';

// ============================================================================
// TYPES
// ============================================================================

interface CategoryHierarchyProps {
  onCreateCategory?: (parentId?: string) => void;
  onEditCategory?: (category: Category) => void;
  onViewCategory?: (category: Category) => void;
  onMoveCategory?: (data: MoveCategoryData) => void;
  onToggleStatus?: (category: Category) => void;
  onDeleteCategory?: (category: Category) => void;
  className?: string;
}

interface TreeNodeProps {
  category: CategoryTree;
  level: number;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  onCreateChild: (parentId: string) => void;
  onEdit: (category: Category) => void;
  onView: (category: Category) => void;
  onToggleStatus: (category: Category) => void;
  onDelete: (category: Category) => void;
  onMove: (data: MoveCategoryData) => void;
}

// ============================================================================
// CATEGORY HIERARCHY COMPONENT
// ============================================================================

export function CategoryHierarchy({
  onCreateCategory,
  onEditCategory,
  onViewCategory,
  onMoveCategory,
  onToggleStatus,
  onDeleteCategory,
  className,
}: CategoryHierarchyProps) {
  // ============================================================================
  // STATE & HOOKS
  // ============================================================================

  const { hierarchy, loading, error, refresh } = useCategoryHierarchy();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [draggedCategory, setDraggedCategory] = useState<Category | null>(null);

  // ============================================================================
  // MEMOIZED VALUES
  // ============================================================================

  const rootCategories = useMemo(() => {
    return hierarchy.filter(cat => !cat.parentId);
  }, [hierarchy]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const handleExpandAll = useCallback(() => {
    const allIds = new Set(hierarchy.map(cat => cat.id));
    setExpandedIds(allIds);
  }, [hierarchy]);

  const handleCollapseAll = useCallback(() => {
    setExpandedIds(new Set());
  }, []);

  const handleCreateChild = useCallback((parentId: string) => {
    onCreateCategory?.(parentId);
  }, [onCreateCategory]);

  const handleMove = useCallback((data: MoveCategoryData) => {
    onMoveCategory?.(data);
  }, [onMoveCategory]);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const renderHeader = () => (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between mb-6"
    >
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Jerarquía de Categorías
        </h2>
        <p className="text-gray-600 mt-1">
          Vista de árbol con drag & drop para reorganizar
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="tertiary"
          size="sm"
          onClick={handleExpandAll}
          disabled={loading}
        >
          Expandir Todo
        </Button>
        
        <Button
          variant="tertiary"
          size="sm"
          onClick={handleCollapseAll}
          disabled={loading}
        >
          Colapsar Todo
        </Button>

        {onCreateCategory && (
          <Button
            onClick={() => onCreateCategory()}
            icon={<PlusIcon className="h-4 w-4" />}
            size="sm"
          >
            Nueva Raíz
          </Button>
        )}
      </div>
    </motion.div>
  );

  const renderTree = () => {
    if (loading) {
      return <TreeSkeleton />;
    }

    if (error) {
      return (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={refresh} variant="secondary">
            Reintentar
          </Button>
        </div>
      );
    }

    if (rootCategories.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay categorías
          </h3>
          <p className="text-gray-600 mb-6">
            Comienza creando tu primera categoría raíz
          </p>
          {onCreateCategory && (
            <Button onClick={() => onCreateCategory()}>
              Crear Primera Categoría
            </Button>
          )}
        </div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-1"
      >
        {rootCategories.map((category) => (
          <TreeNode
            key={category.id}
            category={category}
            level={0}
            isExpanded={expandedIds.has(category.id)}
            onToggleExpand={handleToggleExpand}
            onCreateChild={handleCreateChild}
            onEdit={onEditCategory!}
            onView={onViewCategory!}
            onToggleStatus={onToggleStatus!}
            onDelete={onDeleteCategory!}
            onMove={handleMove}
          />
        ))}
      </motion.div>
    );
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className={cn('space-y-6', className)}>
      {renderHeader()}
      
      <Card className="overflow-hidden">
        <div className="p-6">
          {renderTree()}
        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// TREE NODE COMPONENT
// ============================================================================

function TreeNode({
  category,
  level,
  isExpanded,
  onToggleExpand,
  onCreateChild,
  onEdit,
  onView,
  onToggleStatus,
  onDelete,
  onMove,
}: TreeNodeProps) {
  const [showActions, setShowActions] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const hasChildren = category.children && category.children.length > 0;
  const indentLevel = level * 24; // 24px per level

  // ============================================================================
  // DRAG & DROP HANDLERS
  // ============================================================================

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', category.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId && draggedId !== category.id) {
      onMove({
        categoryId: draggedId,
        newParentId: category.id,
      });
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: level * 0.05 }}
    >
      {/* Node Container */}
      <motion.div
        className={cn(
          'group relative rounded-lg transition-all duration-200',
          'hover:bg-gray-50/80',
          isDragOver && 'bg-blue-50 ring-2 ring-blue-200',
          !category.isActive && 'opacity-60',
        )}
        style={{ marginLeft: `${indentLevel}px` }}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
        draggable
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex items-center gap-3 p-3">
          {/* Expand/Collapse Button */}
          <motion.button
            onClick={() => hasChildren && onToggleExpand(category.id)}
            className={cn(
              'flex-shrink-0 p-1 rounded-md transition-colors',
              hasChildren 
                ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100' 
                : 'invisible'
            )}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRightIcon className="h-4 w-4" />
            </motion.div>
          </motion.button>

          {/* Category Image */}
          <div className="flex-shrink-0">
            {category.image ? (
              <img
                src={getCategoryImageUrl(category) || undefined}
                alt={category.name}
                className="h-8 w-8 rounded-lg object-cover bg-gray-100"
              />
            ) : (
              <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center">
                <span className="text-xs font-medium text-gray-500">
                  {category.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Category Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium text-gray-900 truncate">
                {category.name}
              </h3>
              
              {/* Status Badge */}
              <span className={cn(
                'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                category.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              )}>
                {category.isActive ? 'Activa' : 'Inactiva'}
              </span>
            </div>
            
            <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
              <span>{category.productCount} productos</span>
              {hasChildren && (
                <span>{category.children.length} subcategorías</span>
              )}
              <span>Orden: {category.sortOrder}</span>
            </div>
          </div>

          {/* Drag Handle */}
          <motion.div
            className={cn(
              'flex-shrink-0 p-1 text-gray-400 cursor-move transition-opacity',
              showActions ? 'opacity-100' : 'opacity-0'
            )}
            whileHover={{ scale: 1.1 }}
          >
            <ArrowsUpDownIcon className="h-4 w-4" />
          </motion.div>

          {/* Actions Menu */}
          <AnimatePresence>
            {showActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1"
              >
                <IconButton
                  icon={<PlusIcon className="h-3 w-3" />}
                  size="xs"
                  variant="tertiary"
                  onClick={() => onCreateChild(category.id)}
                  aria-label="Agregar subcategoría"
                />
                
                <IconButton
                  icon={<EyeIcon className="h-3 w-3" />}
                  size="xs"
                  variant="tertiary"
                  onClick={() => onView(category)}
                  aria-label="Ver detalles"
                />
                
                <IconButton
                  icon={<PencilIcon className="h-3 w-3" />}
                  size="xs"
                  variant="tertiary"
                  onClick={() => onEdit(category)}
                  aria-label="Editar"
                />
                
                <IconButton
                  icon={category.isActive ? 
                    <EyeSlashIcon className="h-3 w-3" /> : 
                    <EyeIcon className="h-3 w-3" />
                  }
                  size="xs"
                  variant="tertiary"
                  onClick={() => onToggleStatus(category)}
                  aria-label={category.isActive ? 'Desactivar' : 'Activar'}
                />
                
                <IconButton
                  icon={<TrashIcon className="h-3 w-3" />}
                  size="xs"
                  variant="tertiary"
                  onClick={() => onDelete(category)}
                  aria-label="Eliminar"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Connection Lines */}
        {level > 0 && (
          <div className="absolute left-0 top-0 bottom-0 w-px bg-gray-200" 
               style={{ left: `${indentLevel - 12}px` }} />
        )}
      </motion.div>

      {/* Children */}
      <AnimatePresence>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-1 mt-1">
              {category.children.map((child) => (
                <TreeNode
                  key={child.id}
                  category={child}
                  level={level + 1}
                  isExpanded={isExpanded}
                  onToggleExpand={onToggleExpand}
                  onCreateChild={onCreateChild}
                  onEdit={onEdit}
                  onView={onView}
                  onToggleStatus={onToggleStatus}
                  onDelete={onDelete}
                  onMove={onMove}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============================================================================
// TREE SKELETON
// ============================================================================

function TreeSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="flex items-center gap-3 p-3">
            <div className="h-4 w-4 bg-gray-200 rounded" />
            <div className="h-8 w-8 bg-gray-200 rounded-lg" />
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/4" />
            </div>
          </div>
          
          {/* Nested items */}
          {index < 2 && (
            <div className="ml-6 space-y-2">
              {Array.from({ length: 2 }).map((_, childIndex) => (
                <div key={childIndex} className="flex items-center gap-3 p-2">
                  <div className="h-3 w-3 bg-gray-200 rounded" />
                  <div className="h-6 w-6 bg-gray-200 rounded" />
                  <div className="flex-1">
                    <div className="h-3 bg-gray-200 rounded w-1/4 mb-1" />
                    <div className="h-2 bg-gray-200 rounded w-1/6" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}