/**
 * PUBLIC HEADER - Header de la Tienda Pública
 * 
 * Header con logo, búsqueda, navegación y carrito.
 * Responsive con menú hamburguesa en móvil.
 */

import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  UserIcon,
  Bars3Icon,
  XMarkIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  // TODO: Get cart from context
  const cartItemsCount = 0;

  const categories = [
    { name: 'Electrónicos', slug: 'electronics' },
    { name: 'Ropa', slug: 'clothing' },
    { name: 'Hogar', slug: 'home' },
    { name: 'Libros', slug: 'books' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      {/* Top Bar */}
      <div className="border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">E</span>
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">
                E-Commerce
              </span>
            </Link>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <div className="relative w-full">
                <input
                  type="search"
                  placeholder="Buscar productos..."
                  className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Search - Mobile */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 md:hidden"
                aria-label="Search"
              >
                <MagnifyingGlassIcon className="w-6 h-6 text-gray-600" />
              </button>

              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 rounded-lg hover:bg-gray-100"
                aria-label="Shopping cart"
              >
                <ShoppingCartIcon className="w-6 h-6 text-gray-600" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </Link>

              {/* User Menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <UserCircleIcon className="w-6 h-6 text-blue-600" />
                    <span className="hidden lg:block text-sm font-medium text-gray-700">
                      {user?.name || user?.email}
                    </span>
                  </button>

                  {/* User Dropdown */}
                  {userMenuOpen && (
                    <>
                      {/* Backdrop */}
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      
                      {/* Menu */}
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        {/* User Info */}
                        <div className="px-4 py-3 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-900">
                            {user?.name || 'Usuario'}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {user?.email}
                          </p>
                          <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                            {user?.role === 'admin' ? 'Administrador' : user?.role === 'moderator' ? 'Moderador' : 'Cliente'}
                          </span>
                        </div>

                        {/* Menu Items */}
                        <div className="p-2">
                          {user?.role === 'admin' || user?.role === 'moderator' ? (
                            <Link
                              to="/admin"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                            >
                              <ShieldCheckIcon className="w-5 h-5 text-purple-600" />
                              <span>Panel de Administración</span>
                            </Link>
                          ) : (
                            <Link
                              to="/account"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                            >
                              <UserCircleIcon className="w-5 h-5 text-blue-600" />
                              <span>Mi Cuenta</span>
                            </Link>
                          )}

                          <Link
                            to="/account/orders"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                          >
                            <ShoppingCartIcon className="w-5 h-5 text-green-600" />
                            <span>Mis Órdenes</span>
                          </Link>

                          <Link
                            to="/account/settings"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                          >
                            <Cog6ToothIcon className="w-5 h-5 text-gray-600" />
                            <span>Configuración</span>
                          </Link>

                          <hr className="my-2 border-gray-200" />

                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              logout();
                            }}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <ArrowRightOnRectangleIcon className="w-5 h-5" />
                            <span>Cerrar Sesión</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <UserIcon className="w-6 h-6 text-gray-600" />
                    <span className="hidden lg:block text-sm font-medium text-gray-700">
                      Iniciar sesión
                    </span>
                  </button>

                  {/* Login Dropdown */}
                  {userMenuOpen && (
                    <>
                      {/* Backdrop */}
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      
                      {/* Menu */}
                      <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 p-6">
                        <h3 className="text-base font-semibold text-gray-900 mb-4">
                          ¡Bienvenido a E-Commerce!
                        </h3>
                        
                        <Link
                          to="/login"
                          onClick={() => setUserMenuOpen(false)}
                          className="block w-full px-4 py-3 text-center text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors mb-3"
                        >
                          Iniciar sesión
                        </Link>

                        <div className="text-center text-sm text-gray-600 mb-3">
                          O, continúa con:
                        </div>

                        <div className="flex gap-3 mb-4">
                          <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            <span className="text-sm">Google</span>
                          </button>
                          <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                            <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                            <span className="text-sm">Facebook</span>
                          </button>
                        </div>

                        <div className="text-center pt-4 border-t border-gray-200">
                          <p className="text-sm text-gray-600">
                            ¿No tienes cuenta?{' '}
                            <Link
                              to="/sign-up"
                              onClick={() => setUserMenuOpen(false)}
                              className="text-blue-600 hover:text-blue-700 font-medium"
                            >
                              Crear cuenta
                            </Link>
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 md:hidden"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <XMarkIcon className="w-6 h-6 text-gray-600" />
                ) : (
                  <Bars3Icon className="w-6 h-6 text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search */}
      {searchOpen && (
        <div className="md:hidden border-b border-gray-200 p-4">
          <div className="relative">
            <input
              type="search"
              placeholder="Buscar productos..."
              className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </div>
      )}

      {/* Categories Navigation - Desktop */}
      <div className="hidden md:block border-b border-gray-100">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-6 h-12">
            {categories.map((category) => (
              <NavLink
                key={category.slug}
                to={`/categories/${category.slug}`}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-blue-600'
                      : 'text-gray-700 hover:text-blue-600'
                  }`
                }
              >
                {category.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200">
          <nav className="container mx-auto px-4 py-4 space-y-2">
            {categories.map((category) => (
              <NavLink
                key={category.slug}
                to={`/categories/${category.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                {category.name}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
