/**
 * EMPTY STATE COMPONENT - Jony Ive Inspired
 * 
 * Estados vacíos elegantes que guían al usuario.
 * Diseño empático que convierte la ausencia en oportunidad.
 */

import { motion } from 'framer-motion';
import { 
  FolderOpenIcon, 
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { cn } from '../../utils/cn';
import { Button } from './Button';

// ============================================================================
// EMPTY STATE TYPES
// ============================================================================

interface EmptyStateProps {
  type?: 'default' | 'search' | 'error' | 'create';
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary';
  };
  className?: string;
}

// ============================================================================
// EMPTY STATE COMPONENT
// ============================================================================

export const EmptyState = ({
  type = 'default',
  title,
  message,
  icon,
  action,
  className,
}: EmptyStateProps) => {
  // Configuración por tipo
  const typeConfig = {
    default: {
      icon: <FolderOpenIcon className="h-12 w-12" />,
      title: title || 'No hay elementos',
      message: message || 'No se encontraron elementos para mostrar.',
      color: 'text-gray-400',
    },
    search: {
      icon: <MagnifyingGlassIcon className="h-12 w-12" />,
      title: title || 'Sin resultados',
      message: message || 'No se encontraron resultados para tu búsqueda.',
      color: 'text-blue-400',
    },
    error: {
      icon: <ExclamationTriangleIcon className="h-12 w-12" />,
      title: title || 'Error al cargar',
      message: message || 'Ocurrió un error al cargar los datos.',
      color: 'text-red-400',
    },
    create: {
      icon: <PlusIcon className="h-12 w-12" />,
      title: title || 'Comienza creando',
      message: message || 'Crea tu primer elemento para comenzar.',
      color: 'text-green-400',
    },
  };

  const config = typeConfig[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={cn(
        'flex flex-col items-center justify-center',
        'py-12 px-6 text-center',
        className
      )}
    >
      {/* Icon */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={cn('mb-6', config.color)}
      >
        {icon || config.icon}
      </motion.div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="max-w-md"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {config.title}
        </h3>
        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
          {config.message}
        </p>

        {/* Action Button */}
        {action && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
          >
            <Button
              variant={action.variant || 'primary'}
              onClick={action.onClick}
              className="min-w-[120px]"
            >
              {action.label}
            </Button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

// ============================================================================
// SPECIALIZED EMPTY STATES
// ============================================================================

interface EmptySearchProps {
  query?: string;
  onClear?: () => void;
  className?: string;
}

export const EmptySearch = ({ query, onClear, className }: EmptySearchProps) => {
  return (
    <EmptyState
      type="search"
      title="Sin resultados"
      message={
        query 
          ? `No se encontraron resultados para "${query}". Intenta con otros términos.`
          : 'No se encontraron resultados para tu búsqueda.'
      }
      action={onClear ? {
        label: 'Limpiar búsqueda',
        onClick: onClear,
        variant: 'secondary',
      } : undefined}
      className={className}
    />
  );
};

interface EmptyCreateProps {
  entityName?: string;
  onCreate?: () => void;
  className?: string;
}

export const EmptyCreate = ({ 
  entityName = 'elemento', 
  onCreate, 
  className 
}: EmptyCreateProps) => {
  return (
    <EmptyState
      type="create"
      title={`Crea tu primer ${entityName}`}
      message={`No hay ${entityName}s creados aún. Comienza agregando uno nuevo.`}
      action={onCreate ? {
        label: `Crear ${entityName}`,
        onClick: onCreate,
        variant: 'primary',
      } : undefined}
      className={className}
    />
  );
};

interface EmptyErrorProps {
  onRetry?: () => void;
  className?: string;
}

export const EmptyError = ({ onRetry, className }: EmptyErrorProps) => {
  return (
    <EmptyState
      type="error"
      title="Error al cargar"
      message="Ocurrió un error inesperado. Por favor, intenta nuevamente."
      action={onRetry ? {
        label: 'Reintentar',
        onClick: onRetry,
        variant: 'primary',
      } : undefined}
      className={className}
    />
  );
};

// ============================================================================
// EMPTY STATE WITH ILLUSTRATION
// ============================================================================

interface EmptyStateIllustrationProps extends EmptyStateProps {
  illustration?: React.ReactNode;
}

export const EmptyStateIllustration = ({
  illustration,
  ...props
}: EmptyStateIllustrationProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={cn(
        'flex flex-col items-center justify-center',
        'py-16 px-6 text-center',
        props.className
      )}
    >
      {/* Illustration */}
      {illustration && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mb-8"
        >
          {illustration}
        </motion.div>
      )}

      {/* Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="max-w-md"
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-3">
          {props.title || 'No hay elementos'}
        </h3>
        <p className="text-gray-600 mb-8 leading-relaxed">
          {props.message || 'No se encontraron elementos para mostrar.'}
        </p>

        {/* Action Button */}
        {props.action && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
          >
            <Button
              variant={props.action.variant || 'primary'}
              onClick={props.action.onClick}
              size="lg"
              className="min-w-[140px]"
            >
              {props.action.label}
            </Button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};