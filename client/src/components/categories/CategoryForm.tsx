/**
 * CATEGORY FORM COMPONENT - Jony Ive Inspired
 * 
 * Formulario elegante para crear/editar categorías.
 * UX optimizada con validación en tiempo real y microinteracciones fluidas.
 */

import { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';

import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardContent, 
  CardFooter,
  Button, 
  Input, 
  Textarea, 
  Select, 
  ImageUpload 
} from '../ui';

import { useCategories } from '../../hooks/useCategories';
import { categoriesApi } from '../../services/categories.api';
import type { Category, CategoryFormData } from '../../types/category';
import { cn } from '../../utils/cn';

// ============================================================================
// VALIDATION SCHEMA
// ============================================================================

const categoryFormSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre es requerido')
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\u00f1\u00d1\s\-&]+$/, 'El nombre contiene caracteres no válidos'),
  
  description: z
    .string()
    .max(500, 'La descripción no puede exceder 500 caracteres')
    .optional()
    .or(z.literal('')),
  
  image: z
    .string()
    .url('Debe ser una URL válida')
    .optional()
    .or(z.literal('')),
  
  isActive: z.boolean().default(true),
  
  sortOrder: z
    .number()
    .int('Debe ser un número entero')
    .min(0, 'El orden no puede ser negativo')
    .max(9999, 'El orden no puede exceder 9999')
    .optional(),
  
  parentId: z
    .string()
    .uuid('ID de categoría padre inválido')
    .optional()
    .or(z.literal('')),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// ============================================================================
// TYPES
// ============================================================================

interface CategoryFormProps {
  category?: Category;
  onSubmit: (data: CategoryFormData) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
  className?: string;
}

// ============================================================================
// CATEGORY FORM COMPONENT
// ============================================================================

export function CategoryForm({
  category,
  onSubmit,
  onCancel,
  loading = false,
  className,
}: CategoryFormProps) {
  // ============================================================================
  // HOOKS
  // ============================================================================

  const { categories: parentCategories } = useCategories({
    initialFilters: { isActive: true, limit: 100 },
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty, isValid },
    reset,
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name || '',
      description: category?.description || '',
      image: category?.image || '',
      isActive: category?.isActive ?? true,
      sortOrder: category?.sortOrder || 0,
      parentId: category?.parentId || '',
    },
    mode: 'onChange',
  });

  // ============================================================================
  // MEMOIZED VALUES
  // ============================================================================

  const watchedName = watch('name');
  const watchedParentId = watch('parentId');
  
  const parentOptions = useMemo(() => {
    const options = [
      { value: '', label: 'Sin categoría padre (Raíz)' }
    ];
    
    // Filter out current category and its children to prevent circular references
    const availableParents = parentCategories.filter(cat => {
      if (category && cat.id === category.id) return false;
      // TODO: Add logic to filter out children of current category
      return true;
    });
    
    availableParents.forEach(cat => {
      options.push({
        value: cat.id,
        label: cat.name,
      });
    });
    
    return options;
  }, [parentCategories, category]);

  const isEditing = !!category;
  const formTitle = isEditing ? 'Editar Categoría' : 'Nueva Categoría';
  const submitLabel = isEditing ? 'Actualizar' : 'Crear';

  // ============================================================================
  // EFFECTS
  // ============================================================================

  // Reset form when category changes
  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        description: category.description || '',
        image: category.image || '',
        isActive: category.isActive,
        sortOrder: category.sortOrder,
        parentId: category.parentId || '',
      });
    }
  }, [category, reset]);

  // Auto-generate slug preview
  useEffect(() => {
    if (watchedName && !isEditing) {
      // TODO: Add slug preview generation
    }
  }, [watchedName, isEditing]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleFormSubmit = async (data: CategoryFormValues) => {
    try {
      const formData: CategoryFormData = {
        name: data.name,
        description: data.description || undefined,
        image: data.image || undefined,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
        parentId: data.parentId || null,
      };

      await onSubmit(formData);
      
      if (!isEditing) {
        reset(); // Reset form after successful creation
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleImageUpload = async (file: File | null, previewUrl?: string) => {
    if (file) {
      // TODO: Implement actual image upload to server
      // For now, just use the preview URL
      setValue('image', previewUrl || '', { shouldValidate: true, shouldDirty: true });
    } else {
      setValue('image', '', { shouldValidate: true, shouldDirty: true });
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      const confirmed = window.confirm(
        '¿Estás seguro de cancelar? Se perderán los cambios no guardados.'
      );
      if (!confirmed) return;
    }
    
    reset();
    onCancel?.();
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('max-w-2xl mx-auto', className)}
    >
      <Card className="overflow-hidden">
        {/* Header */}
        <CardHeader>
          <CardTitle>{formTitle}</CardTitle>
          {category && (
            <p className="text-sm text-gray-600">
              Última actualización: {new Date(category.updatedAt).toLocaleDateString()}
            </p>
          )}
        </CardHeader>

        {/* Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2">
                Información Básica
              </h3>

              {/* Name */}
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Nombre de la categoría"
                    placeholder="Ej: Electrónicos, Ropa, Hogar..."
                    error={errors.name?.message}
                    hint="Nombre único y descriptivo para la categoría"
                    required
                  />
                )}
              />

              {/* Description */}
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    label="Descripción"
                    placeholder="Describe brevemente esta categoría..."
                    rows={3}
                    error={errors.description?.message}
                    hint="Descripción opcional que ayude a los usuarios a entender la categoría"
                  />
                )}
              />
            </motion.div>

            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2 mb-4">
                Imagen
              </h3>

              <Controller
                name="image"
                control={control}
                render={({ field }) => (
                  <ImageUpload
                    label="Imagen de la categoría"
                    value={field.value}
                    onChange={handleImageUpload}
                    error={errors.image?.message}
                    hint="Imagen representativa de la categoría (opcional)"
                    maxSize={5}
                  />
                )}
              />
            </motion.div>

            {/* Organization */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2">
                Organización
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Parent Category */}
                <Controller
                  name="parentId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label="Categoría padre"
                      placeholder="Seleccionar categoría padre..."
                      options={parentOptions}
                      error={errors.parentId?.message}
                      hint="Categoría bajo la cual se organizará esta categoría"
                    />
                  )}
                />

                {/* Sort Order */}
                <Controller
                  name="sortOrder"
                  control={control}
                  render={({ field: { value, onChange, ...field } }) => (
                    <Input
                      {...field}
                      type="number"
                      value={value?.toString() || '0'}
                      onChange={(e) => onChange(parseInt(e.target.value) || 0)}
                      label="Orden de visualización"
                      placeholder="0"
                      error={errors.sortOrder?.message}
                      hint="Número para ordenar las categorías (menor = primero)"
                    />
                  )}
                />
              </div>
            </motion.div>

            {/* Status */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2 mb-4">
                Estado
              </h3>

              <Controller
                name="isActive"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <div className="flex items-center gap-3">
                    <motion.button
                      type="button"
                      onClick={() => onChange(!value)}
                      className={cn(
                        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                        value ? 'bg-green-600' : 'bg-gray-200'
                      )}
                      whileTap={{ scale: 0.95 }}
                    >
                      <motion.span
                        className="inline-block h-4 w-4 transform rounded-full bg-white shadow-lg"
                        animate={{ x: value ? 24 : 4 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    </motion.button>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {value ? 'Categoría activa' : 'Categoría inactiva'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {value 
                          ? 'La categoría será visible para los usuarios'
                          : 'La categoría estará oculta para los usuarios'
                        }
                      </p>
                    </div>
                  </div>
                )}
              />
            </motion.div>
          </CardContent>

          {/* Footer */}
          <CardFooter>
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                {isDirty && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-1"
                  >
                    <div className="h-2 w-2 bg-orange-400 rounded-full" />
                    Cambios sin guardar
                  </motion.span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {onCancel && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleCancel}
                    disabled={isSubmitting || loading}
                  >
                    Cancelar
                  </Button>
                )}
                
                <Button
                  type="submit"
                  loading={isSubmitting || loading}
                  disabled={!isValid || (!isDirty && isEditing)}
                >
                  {submitLabel}
                </Button>
              </div>
            </div>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}