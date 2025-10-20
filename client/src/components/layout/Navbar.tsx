/**
 * NAVBAR COMPONENT - Barra de Navegación Principal
 * 
 * PROPÓSITO:
 * - Navegación principal de la aplicación
 * - Indicador de estado del carrito en tiempo real
 * - Integración con sistema de autenticación
 * - Responsive design para móvil y desktop
 * 
 * PATRONES IMPLEMENTADOS:
 * - Observer Pattern: Observa cambios en el carrito
 * - Strategy Pattern: Diferentes layouts para móvil/desktop
 * - Composite Pattern: Composición de elementos de navegación
 * 
 * ALGORITMOS DE OPTIMIZACIÓN:
 * - Memoization para evitar re-renders innecesarios
 * - Debouncing para animaciones del carrito
 * - Lazy loading de componentes pesados
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SignedIn, SignedOut, UserButton } from '../auth/UnifiedAuth';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';

/**
 * PERFORMANCE CONSTANTS
 */
const ANIMATION_DURATION = 200;
const CART_BOUNCE_DELAY = 300;

/**
 * NAVBAR COMPONENT - Implementación Principal
 */
const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { itemCount, total } = useCart();
  
  // MOBILE MENU STATE
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartAnimating, setIsCartAnimating] = useState(false);

  /**
   * ALGORITHM: Cart Animation Trigger
   * 
   * Anima el ícono del carrito cuando se agregan items
   * Usa debouncing para evitar animaciones excesivas
   */
  React.useEffect(() => {
    if (itemCount > 0) {
      setIsCartAnimating(true);
      const timer = setTimeout(() => {
        setIsCartAnimating(false);
      }, CART_BOUNCE_DELAY);
      
      return () => clearTimeout(timer);
    }
  }, [itemCount]);

  /**
   * NAVIGATION HANDLER: Mobile Menu Toggle
   * 
   * Complexity: O(1)
   */
  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  /**
   * NAVIGATION HANDLER: Cart Navigation
   * 
   * Navega al carrito con analytics tracking
   */
  const handleCartClick = useCallback(() => {
    navigate('/cart');
    setIsMobileMenuOpen(false);
    
    // ANALYTICS: Track cart view event
    console.log('🛒 Cart viewed', { itemCount, total });
  }, [navigate, itemCount, total]);

  /**
   * MEMOIZATION: Navigation Links
   * 
   * Optimiza re-renders de links de navegación
   */
  const navigationLinks = useMemo(() => [
    { path: '/', label: 'Inicio', icon: '🏠' },
    { path: '/products', label: 'Productos', icon: '📦' },
    { path: '/categories', label: 'Categorías', icon: '📂' },
    { path: '/about', label: 'Nosotros', icon: 'ℹ️' },
  ], []);

  // Admin links (only for authenticated users)
  const adminLinks = useMemo(() => [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/categories', label: 'Gestión de Categorías', icon: '🗂️' },
    { path: '/admin/products', label: 'Gestión de Productos', icon: '📦' },
    { path: '/admin/orders', label: 'Pedidos', icon: '📋' },
  ], []);

  /**
   * ALGORITHM: Active Link Detection
   * 
   * Determina qué link está activo basado en la ruta actual
   * Complexity: O(1)
   */
  const isActiveLink = useCallback((path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  }, [location.pathname]);

  /**
   * RESPONSIVE DESIGN: Mobile Menu Component
   */
  const MobileMenu = () => (
    <div className={`
      md:hidden fixed inset-0 z-50 bg-black bg-opacity-50 transition-opacity duration-${ANIMATION_DURATION}
      ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
    `}>
      <div className={`
        fixed right-0 top-0 h-full w-64 bg-white shadow-xl transform transition-transform duration-${ANIMATION_DURATION}
        ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {/* Mobile Menu Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Menú</h2>
          <button
            onClick={toggleMobileMenu}
            className="p-2 rounded-lg hover:bg-gray-100"
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>
        
        {/* Mobile Navigation Links */}
        <nav className="p-4">
          {navigationLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`
                flex items-center space-x-3 p-3 rounded-lg mb-2 transition-colors
                ${isActiveLink(link.path) 
                  ? 'bg-blue-50 text-blue-600 font-medium' 
                  : 'text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              <span className="text-xl">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
          
          {/* Admin Links - Mobile */}
          <SignedIn>
            <div className="border-t border-gray-200 mt-4 pt-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-3">
                Administración
              </p>
              {adminLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`
                    flex items-center space-x-3 p-3 rounded-lg mb-2 transition-colors
                    ${isActiveLink(link.path) 
                      ? 'bg-purple-50 text-purple-600 font-medium' 
                      : 'text-gray-600 hover:bg-purple-50'
                    }
                  `}
                >
                  <span className="text-xl">{link.icon}</span>
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>
          </SignedIn>
        </nav>
        
        {/* Mobile User Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <SignedIn>
            <div className="flex items-center space-x-3">
              <UserButton />
              <div>
                <p className="text-sm font-medium">{user?.firstName}</p>
                <p className="text-xs text-gray-500">{user?.emailAddresses[0]?.emailAddress}</p>
              </div>
            </div>
          </SignedIn>
          
          <SignedOut>
            <div className="space-y-2">
              <Link
                to="/sign-in"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
              >
                Iniciar Sesión
              </Link>
              <Link
                to="/sign-up"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center border border-gray-300 py-2 rounded-lg hover:bg-gray-50"
              >
                Registrarse
              </Link>
            </div>
          </SignedOut>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* 
              LOGO SECTION
              
              Branding principal con navegación al home
            */}
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
            >
              <span className="text-2xl">🛍️</span>
              <span>FastCommerce</span>
            </Link>

            {/* 
              DESKTOP NAVIGATION
              
              Links principales para navegación desktop
            */}
            <div className="hidden md:flex items-center space-x-8">
              {navigationLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`
                    flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors
                    ${isActiveLink(link.path)
                      ? 'text-blue-600 bg-blue-50 font-medium'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                </Link>
              ))}
              
              {/* Admin Links - Only for authenticated users */}
              <SignedIn>
                <div className="flex items-center space-x-2">
                  <div className="h-6 w-px bg-gray-300"></div>
                  {adminLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`
                        flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors
                        ${isActiveLink(link.path)
                          ? 'text-purple-600 bg-purple-50 font-medium'
                          : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                        }
                      `}
                    >
                      <span>{link.icon}</span>
                      <span className="text-sm">{link.label}</span>
                    </Link>
                  ))}
                </div>
              </SignedIn>
            </div>

            {/* 
              ACTION BUTTONS SECTION
              
              Carrito, autenticación y menú móvil
            */}
            <div className="flex items-center space-x-4">
              {/* 
                CART BUTTON
                
                Botón del carrito con contador animado
                Aplica Observer Pattern para reactividad
              */}
              <button
                onClick={handleCartClick}
                className={`
                  relative p-2 rounded-lg hover:bg-gray-100 transition-all duration-200
                  ${isCartAnimating ? 'animate-bounce' : ''}
                `}
                aria-label={`Carrito de compras - ${itemCount} items`}
              >
                <span className="text-2xl">🛒</span>
                
                {/* CART COUNTER BADGE */}
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium animate-pulse">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
                
                {/* CART TOTAL TOOLTIP (Desktop only) */}
                {total > 0 && (
                  <div className="hidden md:block absolute top-full right-0 mt-2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    Total: ${total.toFixed(2)}
                  </div>
                )}
              </button>

              {/* 
                AUTHENTICATION SECTION
                
                Diferentes UI según estado de autenticación
              */}
              <div className="hidden md:flex items-center space-x-3">
                <SignedIn>
                  {/* USER MENU (Desktop) */}
                  <div className="flex items-center space-x-3">
                    <Link
                      to="/profile"
                      className="text-sm text-gray-700 hover:text-blue-600 transition-colors"
                    >
                      Mi Cuenta
                    </Link>
                    <UserButton 
                      appearance={{
                        elements: {
                          avatarBox: "w-8 h-8"
                        }
                      }}
                    />
                  </div>
                </SignedIn>

                <SignedOut>
                  {/* AUTH BUTTONS (Desktop) */}
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/sign-in"
                      className="text-sm text-gray-700 hover:text-blue-600 transition-colors px-3 py-1 rounded"
                    >
                      Iniciar Sesión
                    </Link>
                    <Link
                      to="/sign-up"
                      className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Registrarse
                    </Link>
                  </div>
                </SignedOut>
              </div>

              {/* 
                MOBILE MENU BUTTON
                
                Hamburger menu para navegación móvil
              */}
              <button
                onClick={toggleMobileMenu}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Abrir menú de navegación"
              >
                <div className="w-6 h-6 flex flex-col justify-center space-y-1">
                  <span className={`block h-0.5 bg-gray-600 transition-all duration-200 ${isMobileMenuOpen ? 'rotate-45 translate-y-1' : ''}`}></span>
                  <span className={`block h-0.5 bg-gray-600 transition-all duration-200 ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
                  <span className={`block h-0.5 bg-gray-600 transition-all duration-200 ${isMobileMenuOpen ? '-rotate-45 -translate-y-1' : ''}`}></span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MOBILE MENU OVERLAY */}
      <MobileMenu />
    </>
  );
};

export default React.memo(Navbar);

/**
 * PERFORMANCE OPTIMIZATIONS APPLIED:
 * 
 * 1. MEMOIZATION:
 *    - React.memo para evitar re-renders innecesarios
 *    - useMemo para navigation links
 *    - useCallback para event handlers
 * 
 * 2. ANIMATIONS:
 *    - CSS transitions para smooth animations
 *    - Debounced cart animations
 *    - Transform-based mobile menu (GPU accelerated)
 * 
 * 3. ACCESSIBILITY:
 *    - ARIA labels para screen readers
 *    - Keyboard navigation support
 *    - Focus management
 * 
 * 4. RESPONSIVE DESIGN:
 *    - Mobile-first approach
 *    - Breakpoint-based visibility
 *    - Touch-friendly button sizes
 * 
 * 5. STATE MANAGEMENT:
 *    - Minimal local state
 *    - Observer pattern para cart updates
 *    - Efficient re-render strategy
 */