/**
 * ADMIN TOPBAR - Barra Superior del Panel Admin
 * 
 * Topbar con menú hamburguesa, breadcrumbs, notificaciones y menú de usuario.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bars3Icon,
  BellIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  HomeIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';

interface AdminTopbarProps {
  onMenuToggle: () => void;
  sidebarCollapsed: boolean;
}

export function AdminTopbar({ onMenuToggle, sidebarCollapsed }: AdminTopbarProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left Side */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu Toggle */}
          <button
            onClick={onMenuToggle}
            className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
            aria-label="Toggle menu"
          >
            <Bars3Icon className="w-6 h-6 text-gray-600" />
          </button>

          {/* Breadcrumbs - TODO: Implement dynamic breadcrumbs */}
          <div className="hidden md:block">
            <nav className="text-sm text-gray-600">
              <span>Dashboard</span>
            </nav>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {/* Back to Store Button */}
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <HomeIcon className="w-5 h-5" />
            <span className="hidden sm:inline">Volver a la Tienda</span>
            <span className="sm:hidden">Tienda</span>
          </Link>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative p-2 rounded-lg hover:bg-gray-100"
              aria-label="Notifications"
            >
              <BellIcon className="w-6 h-6 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* Notifications Dropdown - TODO: Implement */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200">
                <div className="p-4">
                  <p className="text-sm text-gray-500">No hay notificaciones</p>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <UserCircleIcon className="w-8 h-8 text-gray-600" />
              )}
              <span className="hidden md:block text-sm font-medium text-gray-700">
                {user?.name || user?.email}
              </span>
            </button>

            {/* User Dropdown */}
            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200">
                <div className="p-2">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    <ArrowRightOnRectangleIcon className="w-4 h-4" />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
