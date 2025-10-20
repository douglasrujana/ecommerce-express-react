/**
 * GLOBAL TYPES
 * 
 * PROPÓSITO:
 * - Tipos TypeScript compartidos en toda la aplicación
 * - Interfaces para entidades principales
 * - Tipos para props comunes
 * - Enums y constantes tipadas
 * 
 * CASOS DE USO:
 * - Importar tipos en cualquier componente
 * - Mantener consistencia de tipos
 * - Facilitar refactoring
 */

// Re-export types from services for convenience
export type { Product, ProductsFilters } from '../services/products.api';
export type { Category, CategoryWithProducts } from '../services/categories.api';
export type { CartItem } from '../hooks/useCart';
export type { ApiError, ApiResponse } from '../services/api';

// User types (for Clerk integration)
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Order types
export interface Order {
  id: string;
  userId: string;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  shippingAddress?: ShippingAddress;
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product: Product;
  quantity: number;
  price: number; // Price at time of purchase
}

export interface CreateOrderRequest {
  items: {
    productId: string;
    quantity: number;
  }[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

// Common component props
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface LoadingProps {
  loading?: boolean;
  error?: string | null;
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select';
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

// Search and filter types
export interface SearchFilters {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: SortOption;
  sortOrder?: 'asc' | 'desc';
}

export type SortOption = 'name' | 'price' | 'newest' | 'rating';

// Pagination types
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Theme types
export type Theme = 'light' | 'dark' | 'system';

// Responsive breakpoints
export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

// Component size variants
export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Color variants
export type ColorVariant = 
  | 'primary' 
  | 'secondary' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'info' 
  | 'gray';

// Button variants
export type ButtonVariant = 
  | 'solid' 
  | 'outline' 
  | 'ghost' 
  | 'link';

// Input variants
export type InputVariant = 
  | 'default' 
  | 'filled' 
  | 'outline';

// Modal types
export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: Size;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
}

// Toast types
export interface ToastOptions {
  type?: Notification['type'];
  duration?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

// Route types
export interface RouteConfig {
  path: string;
  component: React.ComponentType;
  exact?: boolean;
  protected?: boolean;
  adminOnly?: boolean;
  title?: string;
  description?: string;
}

// Environment types
export interface EnvironmentConfig {
  API_BASE_URL: string;
  CLERK_PUBLISHABLE_KEY: string;
  NODE_ENV: 'development' | 'production' | 'test';
  DEBUG: boolean;
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Event handler types
export type EventHandler<T = void> = (event: React.SyntheticEvent) => T;
export type ChangeHandler<T = string> = (value: T) => void;
export type ClickHandler = (event: React.MouseEvent) => void;
export type SubmitHandler<T = any> = (data: T) => void | Promise<void>;