/**
 * CATEGORY MANAGER - Jony Ive Inspired
 * 
 * Componente principal que integra lista y formulario de categorías.
 * Experiencia de usuario fluida con transiciones elegantes.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

import { CategoryList } from './CategoryList';
import { CategoryForm } from './CategoryForm';
import { CategoryTreeView } from './CategoryTreeView';
import { CategoryStats } from './CategoryStats';
import { Modal } from '../ui/Modal';
import { ConfirmationModal } from '../ui/Modal';

import { useCategories } from '../../hooks/useCategories';
import type { Category, CategoryFormData, MoveCategoryData } from '../../types/category';
import { cn } from '../../utils/cn';

// ============================================================================
// TYPES
// ============================================================================

interface CategoryManagerProps {
  className?: string;
}

type ModalState = 'closed' | 'create' | 'edit' | 'view';
type ViewMode = 'list' | 'tree';

// ============================================================================
// CATEGORY MANAGER COMPONENT
// ============================================================================

export function CategoryManager({ className }: CategoryManagerProps) {
  // ============================================================================
  // STATE
  // ============================================================================

  const [modalState, setModalState] = useState<ModalState>('closed');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    category: Category | null;
  }>({ isOpen: false, category: null });

  // ============================================================================
  // HOOKS
  // ============================================================================

  const categoriesHook = useCategories();
  
  const {
    createCategory,
    updateCategory,
    deleteCategory,
    loading,
  } = categoriesHook;

  // Mock move category function - should be implemented in the hook
  const handleMoveCategory = async (data: MoveCategoryData) => {
    // TODO: Implement move category logic
    console.log('Move category:', data);
  };

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleCreateCategory = () => {
    setSelectedCategory(null);
    setModalState('create');
  };

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setModalState('edit');
  };

  const handleViewCategory = (category: Category) => {
    setSelectedCategory(category);
    setModalState('view');
  };

  const handleDeleteCategory = (category: Category) => {
    setDeleteConfirmation({
      isOpen: true,
      category,
    });
  };

  const handleCloseModal = () => {
    setModalState('closed');
    setSelectedCategory(null);
  };

  const handleFormSubmit = async (data: CategoryFormData) => {
    try {
      if (modalState === 'create') {
        await createCategory(data);
      } else if (modalState === 'edit' && selectedCategory) {
        await updateCategory(selectedCategory.id, data);
      }
      
      handleCloseModal();
    } catch (error) {
      // Error handling is done in the hook
      console.error('Form submission error:', error);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmation.category) {
      await deleteCategory(deleteConfirmation.category.id);
      setDeleteConfirmation({ isOpen: false, category: null });
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmation({ isOpen: false, category: null });
  };

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const getModalTitle = () => {
    switch (modalState) {
      case 'create':
        return 'Nueva Categoría';
      case 'edit':
        return 'Editar Categoría';
      case 'view':
        return 'Detalles de Categoría';
      default:
        return '';
    }
  };

  const getModalSize = () => {
    return modalState === 'view' ? 'lg' : 'md';
  };

  const renderModalContent = () => {
    if (modalState === 'view' && selectedCategory) {
      return <CategoryDetails category={selectedCategory} />;
    }

    if (modalState === 'create' || modalState === 'edit') {
      return (
        <CategoryForm
          category={selectedCategory || undefined}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseModal}
          loading={loading}
        />
      );
    }

    return null;
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className={cn('min-h-screen bg-gray-50/30', className)}>
      {/* View Mode Toggle */}
      <div className="container mx-auto px-4 pt-8">
        <div className="flex items-center justify-center mb-6">
          <div className="bg-white rounded-lg p-1 shadow-sm border border-gray-200">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-all',
                viewMode === 'list'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              Vista de Lista
            </button>
            <button
              onClick={() => setViewMode('tree')}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-all',
                viewMode === 'tree'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              Vista de Árbol
            </button>
          </div>
        </div>
      </div>

      {/* Stats Dashboard - Temporalmente deshabilitado para evitar múltiples peticiones */}
      {/* <div className="container mx-auto px-4 mb-8">
        <CategoryStats />
      </div> */}

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-8">
        {/* Renderizar solo el modo activo para evitar múltiples peticiones */}
        {viewMode === 'list' && (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <CategoryList
              onCreateCategory={handleCreateCategory}
              onEditCategory={handleEditCategory}
              onViewCategory={handleViewCategory}
              categoriesData={categoriesHook}
            />
          </motion.div>
        )}
        
        {viewMode === 'tree' && (
          <motion.div
            key="tree"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <CategoryTreeView
              onCreateCategory={handleCreateCategory}
              onEditCategory={handleEditCategory}
              onViewCategory={handleViewCategory}
              onMoveCategory={handleMoveCategory}
              onToggleStatus={updateCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          </motion.div>
        )}
      </div>

      {/* Category Form/Details Modal */}
      <Modal
        isOpen={modalState !== 'closed'}
        onClose={handleCloseModal}
        title={getModalTitle()}
        size={getModalSize()}
      >
        <AnimatePresence mode="wait">
          {modalState !== 'closed' && (
            <motion.div
              key={modalState}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderModalContent()}
            </motion.div>
          )}
        </AnimatePresence>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Eliminar Categoría"
        message={
          deleteConfirmation.category
            ? `¿Estás seguro de eliminar la categoría "${deleteConfirmation.category.name}"? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="danger"
        loading={loading}
      />

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'white',
            border: '1px solid #f3f4f6',
            borderRadius: '12px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
        }}
      />
    </div>
  );
}

// ============================================================================
// CATEGORY DETAILS COMPONENT
// ============================================================================

interface CategoryDetailsProps {
  category: Category;
}

function CategoryDetails({ category }: CategoryDetailsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="text-center">
        {category.image && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mx-auto mb-4 h-24 w-24 rounded-full overflow-hidden bg-gray-100"
          >
            <img
              src={category.image}
              alt={category.name}
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {category.name}
        </h2>
        
        {category.description && (
          <p className="text-gray-600 max-w-md mx-auto">
            {category.description}
          </p>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DetailCard
          title="Información General"
          items={[
            { label: 'Slug', value: category.slug },
            { label: 'Estado', value: category.isActive ? 'Activa' : 'Inactiva' },
            { label: 'Orden', value: category.sortOrder.toString() },
          ]}
        />

        <DetailCard
          title="Jerarquía"
          items={[
            { label: 'Categoría Padre', value: category.parent?.name || 'Ninguna (Raíz)' },
            { label: 'Subcategorías', value: category.childrenCount.toString() },
            { label: 'Productos', value: category.productCount.toString() },
          ]}
        />

        <DetailCard
          title="Fechas"
          items={[
            { label: 'Creada', value: new Date(category.createdAt).toLocaleDateString() },
            { label: 'Actualizada', value: new Date(category.updatedAt).toLocaleDateString() },
          ]}
        />

        <DetailCard
          title="Estadísticas"
          items={[
            { label: 'ID', value: category.id },
            { label: 'Productos Totales', value: category.productCount.toString() },
            { label: 'Subcategorías', value: category.childrenCount.toString() },
          ]}
        />
      </div>
    </motion.div>
  );
}

// ============================================================================
// DETAIL CARD COMPONENT
// ============================================================================

interface DetailCardProps {
  title: string;
  items: Array<{ label: string; value: string }>;
}

function DetailCard({ title, items }: DetailCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border border-gray-100 p-4"
    >
      <h3 className="text-sm font-semibold text-gray-900 mb-3 border-b border-gray-100 pb-2">
        {title}
      </h3>
      
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{item.label}:</span>
            <span className="text-sm font-medium text-gray-900">{item.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}