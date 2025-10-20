/**
 * CARD COMPONENT - Jony Ive Inspired
 * 
 * Contenedor elegante con elevación sutil.
 * Diseño limpio que enfatiza el contenido.
 */

import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { CardProps } from './types';
import { cn } from '../../utils/cn';

// ============================================================================
// CARD VARIANTS & STYLES
// ============================================================================

const cardVariants = {
  // Default - Elevación sutil, elegante
  default: [
    'bg-white',
    'border border-gray-100',
    'shadow-sm',
  ],
  
  // Elevated - Más prominente, para contenido importante
  elevated: [
    'bg-white',
    'shadow-lg shadow-gray-900/5',
    'border border-gray-50',
  ],
  
  // Outlined - Minimalista, solo bordes
  outlined: [
    'bg-white',
    'border border-gray-200',
    'shadow-none',
  ],
};

const cardPadding = {
  xs: 'p-2',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
};

const cardRadius = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-lg',
  lg: 'rounded-xl',
  xl: 'rounded-2xl',
  full: 'rounded-full',
};

const cardShadow = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  md: 'shadow-md shadow-gray-900/5',
  lg: 'shadow-lg shadow-gray-900/10',
  xl: 'shadow-xl shadow-gray-900/15',
};

// ============================================================================
// ANIMATION VARIANTS
// ============================================================================

const motionVariants = {
  initial: { 
    scale: 1,
    y: 0,
  },
  whileHover: { 
    scale: 1.01,
    y: -2,
  },
  transition: {
    type: "spring",
    stiffness: 300,
    damping: 20,
  },
};

// ============================================================================
// CARD COMPONENT
// ============================================================================

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({
    variant = 'default',
    padding = 'md',
    radius = 'md',
    shadow = 'sm',
    hover = false,
    className,
    children,
    ...props
  }, ref) => {
    const Component = hover ? motion.div : 'div';
    
    return (
      <Component
        ref={ref}
        className={cn(
          // Base styles - Jony Ive minimalismo
          'relative overflow-hidden',
          'transition-all duration-200 ease-out',
          
          // Variant styles
          cardVariants[variant],
          
          // Padding
          cardPadding[padding],
          
          // Radius
          cardRadius[radius],
          
          // Shadow (override variant shadow if specified)
          shadow !== 'sm' && cardShadow[shadow],
          
          // Custom className
          className
        )}
        {...(hover && {
          variants: motionVariants,
          initial: "initial",
          whileHover: "whileHover",
          transition: motionVariants.transition,
        })}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Card.displayName = 'Card';

// ============================================================================
// CARD SUB-COMPONENTS
// ============================================================================

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const CardHeader = ({ children, className }: CardHeaderProps) => {
  return (
    <div className={cn('mb-4 pb-4 border-b border-gray-100', className)}>
      {children}
    </div>
  );
};

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export const CardTitle = ({ 
  children, 
  className, 
  as: Component = 'h3' 
}: CardTitleProps) => {
  return (
    <Component className={cn(
      'text-lg font-semibold text-gray-900 leading-tight',
      className
    )}>
      {children}
    </Component>
  );
};

interface CardDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export const CardDescription = ({ children, className }: CardDescriptionProps) => {
  return (
    <p className={cn('text-sm text-gray-600 mt-1', className)}>
      {children}
    </p>
  );
};

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export const CardContent = ({ children, className }: CardContentProps) => {
  return (
    <div className={cn('space-y-4', className)}>
      {children}
    </div>
  );
};

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter = ({ children, className }: CardFooterProps) => {
  return (
    <div className={cn('mt-6 pt-4 border-t border-gray-100 flex items-center justify-between', className)}>
      {children}
    </div>
  );
};

// ============================================================================
// CARD GRID COMPONENT
// ============================================================================

interface CardGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: number | { xs?: number; sm?: number; md?: number; lg?: number; xl?: number };
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export const CardGrid = ({ 
  children, 
  className, 
  cols = { xs: 1, sm: 2, lg: 3 },
  gap = 'md'
}: CardGridProps) => {
  const gapClasses = {
    xs: 'gap-2',
    sm: 'gap-3',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8',
  };

  const getColsClass = () => {
    if (typeof cols === 'number') {
      return `grid-cols-${cols}`;
    }
    
    const classes = [];
    if (cols.xs) classes.push(`grid-cols-${cols.xs}`);
    if (cols.sm) classes.push(`sm:grid-cols-${cols.sm}`);
    if (cols.md) classes.push(`md:grid-cols-${cols.md}`);
    if (cols.lg) classes.push(`lg:grid-cols-${cols.lg}`);
    if (cols.xl) classes.push(`xl:grid-cols-${cols.xl}`);
    
    return classes.join(' ');
  };

  return (
    <div className={cn(
      'grid',
      getColsClass(),
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
};