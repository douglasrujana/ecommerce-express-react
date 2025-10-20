/**
 * ADMIN SIDEBAR - Navegación Lateral del Panel Admin
 * 
 * Sidebar con navegación principal, colapsable en desktop y overlay en móvil.
 * Muestra solo items según permisos del usuario.
 */

import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  UsersIcon,
  ShoppingBagIcon,
  FolderIcon,
  ShoppingCartIcon,
  ShieldCheckIcon,
  Cog6ToothIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  permission?: string;
}

interface AdminSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const sidebarItems: SidebarItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: HomeIcon,
    path: '/admin',
  },
  {
    id: 'users',
    label: 'Usuarios',
    icon: UsersIcon,
    path: '/admin/users',
    permission: 'users:read',
  },
  {
    id: 'products',
    label: 'Productos',
    icon: ShoppingBagIcon,
    path: '/admin/products',
    permission: 'products:read',
  },
  {
    id: 'categories',
    label: 'Categorías',
    icon: FolderIcon,
    path: '/admin/categories',
    permission: 'categories:read',
  },
  {
    id: 'orders',
    label: 'Pedidos',
    icon: ShoppingCartIcon,
    path: '/admin/orders',
    permission: 'orders:read',
  },
  {
    id: 'roles',
    label: 'Roles',
    icon: ShieldCheckIcon,
    path: '/admin/roles',
    permission: 'roles:read',
  },
  {
    id: 'settings',
    label: 'Configuración',
    icon: Cog6ToothIcon,
    path: '/admin/settings',
    permission: 'settings:read',
  },
];

import { useAuth } from '../../context/AuthContext';

export function AdminSidebar({
  collapsed,
  mobileOpen,
  onToggle,
  onClose,
}: AdminSidebarProps) {
  const { hasPermission } = useAuth();

  const visibleItems = sidebarItems.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-40
          transition-all duration-300 ease-in-out
          hidden lg:block
          ${collapsed ? 'w-20' : 'w-64'}
        `}
      >
        <SidebarContent
          items={visibleItems}
          collapsed={collapsed}
          onToggle={onToggle}
          onItemClick={() => {}}
        />
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-40
          transition-transform duration-300 ease-in-out
          lg:hidden
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <SidebarContent
          items={visibleItems}
          collapsed={false}
          onToggle={onToggle}
          onItemClick={onClose}
        />
      </aside>
    </>
  );
}

interface SidebarContentProps {
  items: SidebarItem[];
  collapsed: boolean;
  onToggle: () => void;
  onItemClick: () => void;
}

function SidebarContent({
  items,
  collapsed,
  onToggle,
  onItemClick,
}: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!collapsed && (
          <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
        )}
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors hidden lg:block"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRightIcon className="w-5 h-5 text-gray-600" />
          ) : (
            <ChevronLeftIcon className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            onClick={onItemClick}
            className={({ isActive }) =>
              `
              flex items-center gap-3 px-3 py-2.5 rounded-lg
              transition-colors duration-200
              ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }
              ${collapsed ? 'justify-center' : ''}
            `
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="font-medium">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Admin Panel v1.0
          </p>
        </div>
      )}
    </div>
  );
}
