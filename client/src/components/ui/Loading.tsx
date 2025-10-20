/**
 * LOADING COMPONENT - Jony Ive Inspired
 * 
 * Indicadores de carga elegantes y sutiles.
 * Animaciones fluidas que no distraen del contenido.
 */

import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

// ============================================================================
// LOADING SPINNER
// ============================================================================

interface LoadingProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  color?: 'gray' | 'blue' | 'white';
}

export const Loading = ({ 
  size = 'md', 
  className,
  color = 'gray'
}: LoadingProps) => {
  const sizeClasses = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12',
  };

  const colorClasses = {
    gray: 'border-gray-300 border-t-gray-600',
    blue: 'border-blue-200 border-t-blue-600',
    white: 'border-white/30 border-t-white',
  };

  return (
    <motion.div
      className={cn(
        'rounded-full border-2',
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear",
      }}
    />
  );
};

// ============================================================================
// LOADING DOTS
// ============================================================================

interface LoadingDotsProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  color?: 'gray' | 'blue';
}

export const LoadingDots = ({ 
  size = 'md', 
  className,
  color = 'gray'
}: LoadingDotsProps) => {
  const sizeClasses = {
    sm: 'h-1 w-1',
    md: 'h-1.5 w-1.5',
    lg: 'h-2 w-2',
  };

  const colorClasses = {
    gray: 'bg-gray-400',
    blue: 'bg-blue-500',
  };

  const dotVariants = {
    initial: { scale: 0.8, opacity: 0.5 },
    animate: { scale: 1.2, opacity: 1 },
  };

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className={cn(
            'rounded-full',
            sizeClasses[size],
            colorClasses[color]
          )}
          variants={dotVariants}
          initial="initial"
          animate="animate"
          transition={{
            duration: 0.6,
            repeat: Infinity,
            repeatType: "reverse",
            delay: index * 0.2,
          }}
        />
      ))}
    </div>
  );
};

// ============================================================================
// LOADING PULSE
// ============================================================================

interface LoadingPulseProps {
  className?: string;
  children?: React.ReactNode;
}

export const LoadingPulse = ({ className, children }: LoadingPulseProps) => {
  return (
    <motion.div
      className={cn('bg-gray-100 rounded', className)}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {children}
    </motion.div>
  );
};

// ============================================================================
// LOADING OVERLAY
// ============================================================================

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  className?: string;
}

export const LoadingOverlay = ({ 
  isVisible, 
  message = 'Cargando...',
  className 
}: LoadingOverlayProps) => {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        'absolute inset-0 z-50',
        'bg-white/80 backdrop-blur-sm',
        'flex items-center justify-center',
        className
      )}
    >
      <div className="text-center">
        <Loading size="lg" className="mx-auto mb-4" />
        <p className="text-sm text-gray-600 font-medium">
          {message}
        </p>
      </div>
    </motion.div>
  );
};

// ============================================================================
// LOADING SKELETON
// ============================================================================

interface LoadingSkeletonProps {
  lines?: number;
  className?: string;
  avatar?: boolean;
}

export const LoadingSkeleton = ({ 
  lines = 3, 
  className,
  avatar = false 
}: LoadingSkeletonProps) => {
  return (
    <div className={cn('animate-pulse', className)}>
      {avatar && (
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 bg-gray-200 rounded-full" />
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
            <div className="h-3 bg-gray-200 rounded w-1/4" />
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'h-4 bg-gray-200 rounded',
              index === lines - 1 ? 'w-2/3' : 'w-full'
            )}
          />
        ))}
      </div>
    </div>
  );
};