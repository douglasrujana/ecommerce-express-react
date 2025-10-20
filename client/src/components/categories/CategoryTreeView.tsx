/**
 * CATEGORY TREE VIEW - Advanced Drag & Drop
 * 
 * Vista de árbol avanzada con @dnd-kit para drag & drop robusto.
 * Microinteracciones fluidas y reordenamiento intuitivo.
 */

import { useState, useMemo } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRightIcon,
  Bars3Icon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

import { Card, IconButton } from '../ui';
import { useCategoryHierarchy } from '../../hooks/useCategories';
import { getCategoryImageUrl } from '../../services/categories.api';
import type { Category, CategoryTree, MoveCategoryData } from '../../types/category';
import { cn } from '../../utils/cn';

// ============================================================================
// TYPES
// ============================================================================

interface CategoryTreeViewProps {
  onCreateCategory?: (parentId?: string) => void;
  onEditCategory?: (category: Category) => void;
  onViewCategory?: (category: Category) => void;
  onMoveCategory?: (data: MoveCategoryData) => void;
  onToggleStatus?: (category: Category) => void;
  onDeleteCategory?: (category: Category) => void;
  className?: string;
}

interface TreeItemProps {
  category: CategoryTree;
  level: number;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  onAction: (action: string, category: Category) => void;
}

// ============================================================================
// CATEGORY TREE VIEW COMPONENT
// ============================================================================

export function CategoryTreeView({
  onCreateCategory,
  onEditCategory,
  onViewCategory,
  onMoveCategory,
  onToggleStatus,
  onDeleteCategory,
  className,
}: CategoryTreeViewProps) {
  // ============================================================================
  // STATE & HOOKS
  // ============================================================================

  const { hierarchy, loading, error } = useCategoryHierarchy();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // ============================================================================
  // MEMOIZED VALUES
  // ============================================================================

  const flattenedItems = useMemo(() => {
    const flatten = (items: CategoryTree[], level = 0): Array<CategoryTree & { level: number }> => {
      return items.reduce((acc, item) => {
        acc.push({ ...item, level });
        if (expandedIds.has(item.id) && item.children?.length) {
          acc.push(...flatten(item.children, level + 1));
        }
        return acc;
      }, [] as Array<CategoryTree & { level: number }>);
    };

    return flatten(hierarchy.filter(cat => !cat.parentId));
  }, [hierarchy, expandedIds]);

  const activeCategory = useMemo(() => {
    return flattenedItems.find(item => item.id === activeId);
  }, [flattenedItems, activeId]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleToggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleAction = (action: string, category: Category) => {
    switch (action) {
      case 'create':
        onCreateCategory?.(category.id);
        break;
      case 'edit':
        onEditCategory?.(category);
        break;
      case 'view':
        onViewCategory?.(category);
        break;
      case 'toggle':
        onToggleStatus?.(category);
        break;
      case 'delete':
        onDeleteCategory?.(category);
        break;
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const activeCategory = flattenedItems.find(item => item.id === active.id);
      const overCategory = flattenedItems.find(item => item.id === over.id);
      
      if (activeCategory && overCategory && onMoveCategory) {
        onMoveCategory({
          categoryId: activeCategory.id,
          newParentId: overCategory.parentId || null,
        });
      }
    }
    
    setActiveId(null);
  };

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
          Vista de Árbol
        </h2>
        <p className="text-gray-600 mt-1">
          Arrastra y suelta para reorganizar la jerarquía
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setExpandedIds(new Set(hierarchy.map(cat => cat.id)))}
          className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          Expandir Todo
        </button>
        
        <button
          onClick={() => setExpandedIds(new Set())}
          className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          Colapsar Todo
        </button>

        {onCreateCategory && (
          <IconButton
            icon={<PlusIcon className="h-4 w-4" />}
            onClick={() => onCreateCategory()}
            aria-label="Nueva categoría raíz"
          />
        )}
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className={cn('space-y-6', className)}>
        {renderHeader()}
        <Card>
          <TreeSkeleton />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('space-y-6', className)}>
        {renderHeader()}
        <Card>
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
          </div>
        </Card>
      </div>
    );
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className={cn('space-y-6', className)}>
      {renderHeader()}
      
      <Card>
        <div className="p-6">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={flattenedItems.map(item => item.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1">
                {flattenedItems.map((item) => (
                  <SortableTreeItem
                    key={item.id}
                    category={item}
                    level={item.level}
                    isExpanded={expandedIds.has(item.id)}
                    onToggleExpand={handleToggleExpand}
                    onAction={handleAction}
                  />
                ))}
              </div>
            </SortableContext>

            <DragOverlay>
              {activeCategory && (
                <TreeItemOverlay category={activeCategory} />
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// SORTABLE TREE ITEM
// ============================================================================

function SortableTreeItem({
  category,
  level,
  isExpanded,
  onToggleExpand,
  onAction,
}: TreeItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const hasChildren = category.children && category.children.length > 0;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-lg transition-all duration-200',
        'hover:bg-gray-50/80',
        isDragging && 'opacity-50',
        !category.isActive && 'opacity-60',
      )}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: level * 0.02 }}
    >
      <div 
        className="flex items-center gap-3 p-3"
        style={{ paddingLeft: `${level * 24 + 12}px` }}
      >
        {/* Drag Handle */}
        <button
          {...attributes}
          {...listeners}
          className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
        >
          <Bars3Icon className="h-4 w-4" />
        </button>

        {/* Expand/Collapse */}
        <button
          onClick={() => hasChildren && onToggleExpand(category.id)}
          className={cn(
            'flex-shrink-0 p-1 rounded-md transition-colors',
            hasChildren 
              ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100' 
              : 'invisible'
          )}
        >
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronRightIcon className="h-4 w-4" />
          </motion.div>
        </button>

        {/* Category Image */}
        <div className="flex-shrink-0">
          {category.image ? (
            <img
              src={getCategoryImageUrl(category) || undefined}
              alt={category.name}
              className="h-8 w-8 rounded-lg object-cover"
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
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <IconButton
            icon={<PlusIcon className="h-3 w-3" />}
            size="xs"
            variant="tertiary"
            onClick={() => onAction('create', category)}
            aria-label="Agregar subcategoría"
          />
          
          <IconButton
            icon={<EyeIcon className="h-3 w-3" />}
            size="xs"
            variant="tertiary"
            onClick={() => onAction('view', category)}
            aria-label="Ver detalles"
          />
          
          <IconButton
            icon={<PencilIcon className="h-3 w-3" />}
            size="xs"
            variant="tertiary"
            onClick={() => onAction('edit', category)}
            aria-label="Editar"
          />
          
          <IconButton
            icon={<TrashIcon className="h-3 w-3" />}
            size="xs"
            variant="tertiary"
            onClick={() => onAction('delete', category)}
            aria-label="Eliminar"
          />
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// TREE ITEM OVERLAY
// ============================================================================

function TreeItemOverlay({ category }: { category: CategoryTree & { level: number } }) {
  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 max-w-sm">
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          {category.image ? (
            <img
              src={getCategoryImageUrl(category) || undefined}
              alt={category.name}
              className="h-8 w-8 rounded-lg object-cover"
            />
          ) : (
            <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center">
              <span className="text-xs font-medium text-gray-500">
                {category.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 truncate">
            {category.name}
          </h3>
          <p className="text-xs text-gray-500">
            {category.productCount} productos
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TREE SKELETON
// ============================================================================

function TreeSkeleton() {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="flex items-center gap-3 p-3">
            <div className="h-4 w-4 bg-gray-200 rounded" />
            <div className="h-4 w-4 bg-gray-200 rounded" />
            <div className="h-8 w-8 bg-gray-200 rounded-lg" />
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}