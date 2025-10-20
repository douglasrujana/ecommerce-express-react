/**
 * BUTTON COMPONENT - Jony Ive Inspired
 * 
 * Botón minimalista con microinteracciones sutiles.
 * Enfoque en claridad visual y feedback táctil.
 */

import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { ButtonProps } from './types';
import { cn } from '../../utils/cn';

// ============================================================================
// BUTTON VARIANTS & STYLES
// ============================================================================

const buttonVariants = {
  // Primary - Acción principal, elegante y prominente
  primary: [
    'bg-gray-900 text-white',
    'hover:bg-gray-800',
    'focus:ring-2 focus:ring-gray-900 focus:ring-offset-2',
    'active:bg-gray-950',
    'disabled:bg-gray-300 disabled:text-gray-500',
  ],
  
  // Secondary - Acción secundaria, sutil pero clara
  secondary: [
    'bg-white text-gray-900 border border-gray-200',
    'hover:bg-gray-50 hover:border-gray-300',
    'focus:ring-2 focus:ring-gray-200 focus:ring-offset-2',
    'active:bg-gray-100',
    'disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-100',
  ],
  
  // Tertiary - Acción terciaria, minimalista
  tertiary: [
    'bg-transparent text-gray-700',
    'hover:bg-gray-50 hover:text-gray-900',
    'focus:ring-2 focus:ring-gray-200 focus:ring-offset-2',
    'active:bg-gray-100',
    'disabled:text-gray-400',
  ],
  
  // Danger - Acciones destructivas, clara pero no agresiva
  danger: [
    'bg-red-600 text-white',
    'hover:bg-red-700',
    'focus:ring-2 focus:ring-red-600 focus:ring-offset-2',
    'active:bg-red-800',
    'disabled:bg-red-300 disabled:text-red-100',
  ],
  
  // Success - Confirmaciones positivas
  success: [
    'bg-green-600 text-white',
    'hover:bg-green-700',
    'focus:ring-2 focus:ring-green-600 focus:ring-offset-2',
    'active:bg-green-800',
    'disabled:bg-green-300 disabled:text-green-100',
  ],
  
  // Warning - Advertencias sutiles
  warning: [
    'bg-yellow-500 text-white',
    'hover:bg-yellow-600',
    'focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2',
    'active:bg-yellow-700',
    'disabled:bg-yellow-300 disabled:text-yellow-100',
  ],
};

const buttonSizes = {
  xs: 'px-2 py-1 text-xs font-medium',
  sm: 'px-3 py-1.5 text-sm font-medium',
  md: 'px-4 py-2 text-sm font-medium',
  lg: 'px-6 py-3 text-base font-medium',
  xl: 'px-8 py-4 text-lg font-medium',
};

// ============================================================================
// ANIMATION VARIANTS
// ============================================================================

const motionVariants = {
  initial: { scale: 1 },
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: {
    type: "spring",
    stiffness: 400,
    damping: 17,
  },
};

const loadingVariants = {
  animate: {
    rotate: 360,
  },
  transition: {
    duration: 1,
    repeat: Infinity,
    ease: "linear",
  },
};

// ============================================================================
// BUTTON COMPONENT
// ============================================================================

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    variant = 'primary',
    size = 'md',
    loading = false,
    icon,
    iconPosition = 'left',
    fullWidth = false,
    className,
    children,
    disabled,
    ...props
  }, ref) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        className={cn(
          // Base styles - Jony Ive minimalismo
          'inline-flex items-center justify-center',
          'rounded-lg font-medium',
          'transition-all duration-200 ease-out',
          'focus:outline-none focus:ring-offset-white',
          'disabled:cursor-not-allowed disabled:opacity-60',
          
          // Variant styles
          buttonVariants[variant],
          
          // Size styles
          buttonSizes[size],
          
          // Full width
          fullWidth && 'w-full',
          
          // Custom className
          className
        )}
        disabled={isDisabled}
        variants={motionVariants}
        initial="initial"
        whileHover={!isDisabled ? "whileHover" : undefined}
        whileTap={!isDisabled ? "whileTap" : undefined}
        transition={motionVariants.transition}
        {...props}
      >
        {/* Loading Spinner */}
        {loading && (
          <motion.div
            className="mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full"
            variants={loadingVariants}
            animate="animate"
            transition={loadingVariants.transition}
          />
        )}
        
        {/* Left Icon */}
        {icon && iconPosition === 'left' && !loading && (
          <span className={cn('flex-shrink-0', children && 'mr-2')}>
            {icon}
          </span>
        )}
        
        {/* Button Text */}
        {children && (
          <span className="flex-1 truncate">
            {children}
          </span>
        )}
        
        {/* Right Icon */}
        {icon && iconPosition === 'right' && !loading && (
          <span className={cn('flex-shrink-0', children && 'ml-2')}>
            {icon}
          </span>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

// ============================================================================
// BUTTON GROUP COMPONENT
// ============================================================================

interface ButtonGroupProps {
  children: React.ReactNode;
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

export const ButtonGroup = ({ 
  children, 
  className, 
  orientation = 'horizontal' 
}: ButtonGroupProps) => {
  return (
    <div
      className={cn(
        'inline-flex',
        orientation === 'horizontal' ? 'flex-row' : 'flex-col',
        '[&>button]:rounded-none',
        '[&>button:first-child]:rounded-l-lg',
        '[&>button:last-child]:rounded-r-lg',
        orientation === 'vertical' && [
          '[&>button:first-child]:rounded-t-lg [&>button:first-child]:rounded-l-none',
          '[&>button:last-child]:rounded-b-lg [&>button:last-child]:rounded-r-none',
        ],
        '[&>button:not(:first-child)]:border-l-0',
        orientation === 'vertical' && '[&>button:not(:first-child)]:border-l [&>button:not(:first-child)]:border-t-0',
        className
      )}
    >
      {children}
    </div>
  );
};

// ============================================================================
// ICON BUTTON COMPONENT
// ============================================================================

interface IconButtonProps extends Omit<ButtonProps, 'children'> {
  icon: React.ReactNode;
  'aria-label': string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, size = 'md', className, ...props }, ref) => {
    const iconSizes = {
      xs: 'h-3 w-3',
      sm: 'h-4 w-4', 
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
      xl: 'h-7 w-7',
    };

    return (
      <Button
        ref={ref}
        size={size}
        className={cn(
          'aspect-square p-0',
          '[&>span]:m-0',
          className
        )}
        {...props}
      >
        <span className={iconSizes[size]}>
          {icon}
        </span>
      </Button>
    );
  }
);

IconButton.displayName = 'IconButton';