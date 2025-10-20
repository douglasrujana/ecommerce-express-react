# Design Document - Admin Layout & Public Store

## Overview

Este documento define el diseño técnico para implementar un e-commerce completo con panel de administración y tienda pública. El diseño sigue principios de UX/UI modernos, accesibilidad, performance y arquitectura escalable.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + TypeScript)            │
│  ┌──────────────────────┐  ┌──────────────────────────────┐ │
│  │   Public Store       │  │   Admin Panel                │ │
│  │  - Home              │  │  - Dashboard                 │ │
│  │  - Products          │  │  - Users CRUD                │ │
│  │  - Checkout          │  │  - Products CRUD             │ │
│  │  - Customer Dashboard│  │  - Categories CRUD           │ │
│  └──────────────────────┘  └──────────────────────────────┘ │
│                                                               │
│  ┌──────────────────────────────────────────────────────────┐│
│  │         Shared Components & Services                     ││
│  │  - Auth Context  - API Client  - UI Components          ││
│  └──────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              │ JWT Authentication
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Backend (Node.js + Express)              │
│  ┌──────────────────────────────────────────────────────────┐│
│  │                   API Routes                             ││
│  │  /api/auth  /api/users  /api/products  /api/categories  ││
│  └──────────────────────────────────────────────────────────┘│
│  ┌──────────────────────────────────────────────────────────┐│
│  │                   Middleware Layer                       ││
│  │  - Authentication  - Authorization  - Validation         ││
│  └──────────────────────────────────────────────────────────┘│
│  ┌──────────────────────────────────────────────────────────┐│
│  │                   Business Logic                         ││
│  │  - Services  - Controllers  - Repositories              ││
│  └──────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Prisma ORM
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Database (MySQL)                         │
│  - users  - products  - categories  - orders  - roles       │
└─────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Layout Components

#### AdminLayout Component

```typescript
// client/src/layouts/AdminLayout.tsx
interface AdminLayoutProps {
  children: React.ReactNode;
}

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType;
  path: string;
  permission?: string;
  badge?: number;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  
  const sidebarItems: SidebarItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: HomeIcon, path: '/admin' },
    { id: 'users', label: 'Usuarios', icon: UsersIcon, path: '/admin/users', permission: 'users:read' },
    { id: 'products', label: 'Productos', icon: PackageIcon, path: '/admin/products', permission: 'products:read' },
    { id: 'categories', label: 'Categorías', icon: FolderIcon, path: '/admin/categories', permission: 'categories:read' },
    { id: 'orders', label: 'Pedidos', icon: ShoppingCartIcon, path: '/admin/orders', permission: 'orders:read' },
    { id: 'roles', label: 'Roles', icon: ShieldIcon, path: '/admin/roles', permission: 'roles:read' },
    { id: 'settings', label: 'Configuración', icon: SettingsIcon, path: '/admin/settings', permission: 'settings:read' },
  ];
  
  return (
    <div className="admin-layout">
      <Sidebar 
        items={sidebarItems}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div className="admin-content">
        <Topbar 
          user={user}
          onLogout={logout}
          onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
        />
        <main className="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
};
```

#### PublicLayout Component

```typescript
// client/src/layouts/PublicLayout.tsx
interface PublicLayoutProps {
  children: React.ReactNode;
}

const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const { cart } = useCart();
  const { user } = useAuth();
  
  return (
    <div className="public-layout">
      <Header 
        cartItemsCount={cart.items.length}
        user={user}
      />
      <main className="public-main">
        {children}
      </main>
      <Footer />
    </div>
  );
};
```

### 2. Sidebar Component

```typescript
// client/src/components/admin/Sidebar.tsx
interface SidebarProps {
  items: SidebarItem[];
  collapsed: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ items, collapsed, onToggle }) => {
  const location = useLocation();
  const { hasPermission } = useAuth();
  
  const visibleItems = items.filter(item => 
    !item.permission || hasPermission(item.permission)
  );
  
  return (
    <aside className={cn('sidebar', { 'sidebar--collapsed': collapsed })}>
      <div className="sidebar__header">
        <Logo collapsed={collapsed} />
        <button onClick={onToggle} className="sidebar__toggle">
          {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </button>
      </div>
      
      <nav className="sidebar__nav">
        {visibleItems.map(item => (
          <SidebarItem
            key={item.id}
            {...item}
            active={location.pathname === item.path}
            collapsed={collapsed}
          />
        ))}
      </nav>
    </aside>
  );
};
```

### 3. Topbar Component

```typescript
// client/src/components/admin/Topbar.tsx
interface TopbarProps {
  user: User;
  onLogout: () => void;
  onMenuToggle: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ user, onLogout, onMenuToggle }) => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  
  return (
    <header className="topbar">
      <div className="topbar__left">
        <button onClick={onMenuToggle} className="topbar__menu-toggle">
          <MenuIcon />
        </button>
        <Breadcrumbs />
      </div>
      
      <div className="topbar__right">
        <NotificationsDropdown 
          open={notificationsOpen}
          onToggle={() => setNotificationsOpen(!notificationsOpen)}
        />
        
        <UserMenu
          user={user}
          open={userMenuOpen}
          onToggle={() => setUserMenuOpen(!userMenuOpen)}
          onLogout={onLogout}
        />
      </div>
    </header>
  );
};
```

### 4. Data Table Component (Reusable)

```typescript
// client/src/components/ui/DataTable.tsx
interface Column<T> {
  key: string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  onSelectionChange?: (selectedIds: string[]) => void;
}

function DataTable<T extends { id: string }>({
  data,
  columns,
  loading,
  onSort,
  onRowClick,
  selectable,
  onSelectionChange,
}: DataTableProps<T>) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  // Implementation...
  
  return (
    <div className="data-table">
      {loading && <TableSkeleton />}
      {!loading && (
        <table>
          <thead>
            {/* Headers with sort */}
          </thead>
          <tbody>
            {data.map(row => (
              <tr key={row.id} onClick={() => onRowClick?.(row)}>
                {/* Cells */}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
```

### 5. Form Components (Reusable)

```typescript
// client/src/components/ui/Form.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

interface FormProps<T extends z.ZodType> {
  schema: T;
  onSubmit: (data: z.infer<T>) => void | Promise<void>;
  defaultValues?: Partial<z.infer<T>>;
  children: (methods: UseFormReturn<z.infer<T>>) => React.ReactNode;
}

function Form<T extends z.ZodType>({
  schema,
  onSubmit,
  defaultValues,
  children,
}: FormProps<T>) {
  const methods = useForm<z.infer<T>>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)}>
      {children(methods)}
    </form>
  );
}

// Usage example:
const userSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  role: z.enum(['user', 'admin', 'moderator']),
});

<Form schema={userSchema} onSubmit={handleSubmit}>
  {({ register, formState: { errors } }) => (
    <>
      <Input {...register('email')} error={errors.email?.message} />
      <Input {...register('name')} error={errors.name?.message} />
      <Select {...register('role')} options={roleOptions} />
      <Button type="submit">Save</Button>
    </>
  )}
</Form>
```

## Data Models

### Frontend Types

```typescript
// client/src/types/index.ts

export interface User {
  id: string;
  email: string;
  name?: string;
  role: 'user' | 'admin' | 'moderator';
  permissions: string[];
  isActive: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  images: string[];
  categoryId: string;
  category?: Category;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  parent?: Category;
  children?: Category[];
  isActive: boolean;
  sortOrder: number;
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  userId: string;
  user?: User;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: Address;
  paymentMethod: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  price: number;
  total: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  userCount: number;
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

## Error Handling

### Error Boundary Component

```typescript
// client/src/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component<Props, State> {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Log to error tracking service (Sentry, etc.)
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

### API Error Handling

```typescript
// client/src/services/api.ts
export class APIError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new APIError(
      response.status,
      error.code || 'UNKNOWN_ERROR',
      error.message || 'An error occurred',
      error.details
    );
  }
  
  return response.json();
}
```

## Testing Strategy

### Unit Tests

```typescript
// client/src/components/admin/Sidebar.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from './Sidebar';

describe('Sidebar', () => {
  const mockItems = [
    { id: 'dashboard', label: 'Dashboard', icon: HomeIcon, path: '/admin' },
    { id: 'users', label: 'Users', icon: UsersIcon, path: '/admin/users', permission: 'users:read' },
  ];
  
  it('renders all items', () => {
    render(<Sidebar items={mockItems} collapsed={false} onToggle={() => {}} />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Users')).toBeInTheDocument();
  });
  
  it('hides items without permission', () => {
    const { rerender } = render(
      <AuthProvider value={{ hasPermission: () => false }}>
        <Sidebar items={mockItems} collapsed={false} onToggle={() => {}} />
      </AuthProvider>
    );
    expect(screen.queryByText('Users')).not.toBeInTheDocument();
  });
  
  it('toggles collapsed state', () => {
    const onToggle = jest.fn();
    render(<Sidebar items={mockItems} collapsed={false} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: /toggle/i }));
    expect(onToggle).toHaveBeenCalled();
  });
});
```

### Integration Tests

```typescript
// client/src/pages/admin/Users.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { UsersPage } from './UsersPage';
import { server } from '../../mocks/server';
import { rest } from 'msw';

describe('UsersPage', () => {
  it('loads and displays users', async () => {
    render(<UsersPage />);
    
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    });
  });
  
  it('handles error state', async () => {
    server.use(
      rest.get('/api/users', (req, res, ctx) => {
        return res(ctx.status(500));
      })
    );
    
    render(<UsersPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
```

## Performance Optimizations

### 1. Code Splitting

```typescript
// client/src/App.tsx
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const UsersPage = lazy(() => import('./pages/admin/Users'));
const ProductsPage = lazy(() => import('./pages/admin/Products'));

<Suspense fallback={<PageLoader />}>
  <Routes>
    <Route path="/admin" element={<AdminDashboard />} />
    <Route path="/admin/users" element={<UsersPage />} />
    <Route path="/admin/products" element={<ProductsPage />} />
  </Routes>
</Suspense>
```

### 2. Image Optimization

```typescript
// client/src/components/ui/OptimizedImage.tsx
interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  lazy?: boolean;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width,
  height,
  lazy = true,
}) => {
  const [loaded, setLoaded] = useState(false);
  
  return (
    <div className="optimized-image">
      {!loaded && <Skeleton width={width} height={height} />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={lazy ? 'lazy' : 'eager'}
        onLoad={() => setLoaded(true)}
        style={{ display: loaded ? 'block' : 'none' }}
      />
    </div>
  );
};
```

### 3. Virtual Scrolling for Large Lists

```typescript
// client/src/components/ui/VirtualList.tsx
import { useVirtualizer } from '@tanstack/react-virtual';

interface VirtualListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  estimateSize: number;
}

function VirtualList<T>({ items, renderItem, estimateSize }: VirtualListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);
  
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
  });
  
  return (
    <div ref={parentRef} className="virtual-list">
      <div style={{ height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map(virtualItem => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            {renderItem(items[virtualItem.index])}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Accessibility

### 1. Semantic HTML

```typescript
// Use semantic HTML elements
<nav aria-label="Main navigation">
  <ul role="list">
    <li><a href="/admin">Dashboard</a></li>
  </ul>
</nav>

<main id="main-content" role="main">
  <h1>Page Title</h1>
  <article>Content</article>
</main>

<aside role="complementary" aria-label="Sidebar">
  {/* Sidebar content */}
</aside>
```

### 2. Keyboard Navigation

```typescript
// client/src/components/ui/Modal.tsx
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      // Trap focus inside modal
      const focusableElements = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      const firstElement = focusableElements?.[0] as HTMLElement;
      const lastElement = focusableElements?.[focusableElements.length - 1] as HTMLElement;
      
      const handleTab = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
        
        if (e.key === 'Escape') {
          onClose();
        }
      };
      
      document.addEventListener('keydown', handleTab);
      firstElement?.focus();
      
      return () => document.removeEventListener('keydown', handleTab);
    }
  }, [isOpen, onClose]);
  
  if (!isOpen) return null;
  
  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {children}
    </div>
  );
};
```

### 3. ARIA Labels

```typescript
// Proper ARIA labels for interactive elements
<button
  aria-label="Close modal"
  aria-pressed={isOpen}
  onClick={onClose}
>
  <XIcon aria-hidden="true" />
</button>

<input
  type="search"
  aria-label="Search products"
  aria-describedby="search-help"
/>
<span id="search-help" className="sr-only">
  Enter product name or SKU
</span>
```

## Responsive Design

### Breakpoints

```scss
// client/src/styles/breakpoints.scss
$breakpoints: (
  'mobile': 320px,
  'tablet': 768px,
  'desktop': 1024px,
  'wide': 1440px,
);

@mixin respond-to($breakpoint) {
  @media (min-width: map-get($breakpoints, $breakpoint)) {
    @content;
  }
}

// Usage:
.sidebar {
  width: 100%;
  
  @include respond-to('tablet') {
    width: 80px; // Collapsed
  }
  
  @include respond-to('desktop') {
    width: 240px; // Expanded
  }
}
```

### Mobile-First Approach

```scss
// Start with mobile styles, then enhance for larger screens
.data-table {
  // Mobile: Card layout
  display: block;
  
  tr {
    display: block;
    margin-bottom: 1rem;
    border: 1px solid #e5e7eb;
    border-radius: 0.5rem;
  }
  
  td {
    display: flex;
    justify-content: space-between;
    padding: 0.5rem 1rem;
    
    &::before {
      content: attr(data-label);
      font-weight: 600;
    }
  }
  
  // Tablet and up: Table layout
  @include respond-to('tablet') {
    display: table;
    
    tr {
      display: table-row;
      margin: 0;
      border: none;
    }
    
    td {
      display: table-cell;
      
      &::before {
        content: none;
      }
    }
  }
}
```

## Security Considerations

### 1. XSS Prevention

```typescript
// Always sanitize user input
import DOMPurify from 'dompurify';

const SafeHTML: React.FC<{ html: string }> = ({ html }) => {
  const sanitized = DOMPurify.sanitize(html);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
};
```

### 2. CSRF Protection

```typescript
// Include CSRF token in forms
const CSRFToken: React.FC = () => {
  const token = useMemo(() => generateCSRFToken(), []);
  
  return <input type="hidden" name="_csrf" value={token} />;
};
```

### 3. Content Security Policy

```html
<!-- public/index.html -->
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline'; 
               img-src 'self' data: https:; 
               font-src 'self' data:;">
```

## Deployment Considerations

### Environment Variables

```typescript
// client/src/config/env.ts
export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  environment: import.meta.env.VITE_NODE_ENV || 'development',
  isDevelopment: import.meta.env.VITE_NODE_ENV === 'development',
  isProduction: import.meta.env.VITE_NODE_ENV === 'production',
};
```

### Build Optimization

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@headlessui/react', 'framer-motion'],
          'form-vendor': ['react-hook-form', 'zod'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});
```

## Monitoring & Analytics

### Error Tracking

```typescript
// client/src/services/monitoring.ts
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.VITE_NODE_ENV,
  tracesSampleRate: 1.0,
});

export function logError(error: Error, context?: Record<string, any>) {
  Sentry.captureException(error, { extra: context });
}
```

### Performance Monitoring

```typescript
// client/src/services/performance.ts
export function measurePageLoad() {
  if ('performance' in window) {
    const perfData = window.performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    
    // Send to analytics
    analytics.track('page_load', {
      duration: pageLoadTime,
      page: window.location.pathname,
    });
  }
}
```
