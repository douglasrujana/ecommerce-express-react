/**
 * UI COMPONENT TYPES - Design System Types
 * 
 * Tipos compartidos para el sistema de diseño.
 * Consistencia y type safety en toda la aplicación.
 */

import { ReactNode, HTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

// ============================================================================
// BASE TYPES
// ============================================================================

export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Variant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'success' | 'warning';
export type Color = 'gray' | 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'pink';
export type Radius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type Shadow = 'none' | 'sm' | 'md' | 'lg' | 'xl';

// ============================================================================
// COMPONENT PROPS
// ============================================================================

export interface BaseProps {
  className?: string;
  children?: ReactNode;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, BaseProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, BaseProps {
  label?: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  variant?: 'default' | 'filled' | 'outlined';
}

export interface CardProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: Size;
  radius?: Radius;
  shadow?: Shadow;
  hover?: boolean;
}

export interface BadgeProps extends BaseProps {
  variant?: Variant;
  size?: Size;
  dot?: boolean;
}

export interface ModalProps extends BaseProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: Size;
  closeOnOverlay?: boolean;
}

export interface TooltipProps extends BaseProps {
  content: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
}

export interface TableColumn<T = any> {
  key: string;
  title: string;
  render?: (value: any, record: T, index: number) => ReactNode;
  sortable?: boolean;
  width?: string | number;
  align?: 'left' | 'center' | 'right';
}

export interface TableProps<T = any> extends BaseProps {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyText?: string;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface PaginationProps extends BaseProps {
  current: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
  showTotal?: boolean;
}

// ============================================================================
// ANIMATION TYPES
// ============================================================================

export interface AnimationProps {
  initial?: any;
  animate?: any;
  exit?: any;
  transition?: any;
  whileHover?: any;
  whileTap?: any;
}

// ============================================================================
// FORM TYPES
// ============================================================================

export interface FormFieldProps extends BaseProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
}

// ============================================================================
// LAYOUT TYPES
// ============================================================================

export interface GridProps extends BaseProps {
  cols?: number | { xs?: number; sm?: number; md?: number; lg?: number; xl?: number };
  gap?: Size;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
}

export interface StackProps extends BaseProps {
  direction?: 'row' | 'column';
  gap?: Size;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: boolean;
}