/**
 * APP COMPONENT - Aplicación Principal con Routing Avanzado
 * 
 * ARQUITECTURA APLICADA:
 * - Single Page Application (SPA) con React Router
 * - Context Provider Pattern para estado global
 * - Error Boundary Pattern para manejo de errores
 * - Lazy Loading Pattern para code splitting
 * - Layout Pattern para estructura consistente
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo maneja routing y layout principal
 * - Open/Closed: Extensible para nuevas rutas
 * - Dependency Inversion: Depende de abstracciones (Context, Router)
 * 
 * PERFORMANCE OPTIMIZATIONS:
 * - Code splitting con React.lazy
 * - Preloading de rutas críticas
 * - Memoization de componentes pesados
 * - Suspense boundaries para loading states
 */

import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartProvider';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Layout Components
import { AdminLayout } from './layouts/AdminLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AccountLayout } from './layouts/AccountLayout';
import LoadingSpinner from './components/ui/LoadingSpinner';
import ErrorBoundary from './components/ui/ErrorBoundary';

// LAZY LOADING: Code splitting para mejor performance
const HomePage = React.lazy(() => import('./pages/HomePage'));
const ProductDetailPage = React.lazy(() => import('./pages/ProductDetailPage'));
const CartPage = React.lazy(() => import('./pages/CartPage'));
const CheckoutPage = React.lazy(() => import('./pages/CheckoutPage'));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const SignUpPage = React.lazy(() => import('./pages/SignUpPage'));

// Admin Pages
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = React.lazy(() => import('./pages/admin/AdminUsers'));
const AdminProducts = React.lazy(() => import('./pages/admin/AdminProducts'));
const AdminOrders = React.lazy(() => import('./pages/admin/AdminOrders'));

// Category Management
const CategoriesPage = React.lazy(() => import('./pages/CategoriesPage'));

// Account Pages (Customer Dashboard)
const AccountDashboard = React.lazy(() => import('./pages/account/AccountDashboard'));
const AccountOrders = React.lazy(() => import('./pages/account/AccountOrders'));
const AccountAddresses = React.lazy(() => import('./pages/account/AccountAddresses'));
const AccountPaymentMethods = React.lazy(() => import('./pages/account/AccountPaymentMethods'));
const AccountReturns = React.lazy(() => import('./pages/account/AccountReturns'));
const AccountInvoices = React.lazy(() => import('./pages/account/AccountInvoices'));
const AccountWishlist = React.lazy(() => import('./pages/account/AccountWishlist'));
const AccountSettings = React.lazy(() => import('./pages/account/AccountSettings'));



/**
 * LOADING FALLBACK COMPONENT
 * 
 * Componente de loading para Suspense boundaries
 */
const PageLoadingFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner size="large" />
  </div>
);

/**
 * APP COMPONENT - Componente Principal
 * 
 * PROVIDER PATTERN: Múltiples providers para diferentes responsabilidades
 * - ClerkProvider: Autenticación y gestión de usuarios
 * - CartProvider: Estado global del carrito de compras
 * - Router: Navegación y routing
 * - ErrorBoundary: Manejo de errores a nivel aplicación
 */
function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <ToastProvider>
            <CartProvider>
              <Suspense fallback={<PageLoadingFallback />}>
                <Routes>
                {/* PUBLIC ROUTES - Using PublicLayout */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products/:id" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/sign-up" element={<SignUpPage />} />
                  
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute>
                        <CheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                {/* ACCOUNT ROUTES - Customer Dashboard */}
                <Route
                  path="/account"
                  element={
                    <ProtectedRoute>
                      <AccountLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AccountDashboard />} />
                  <Route path="orders" element={<AccountOrders />} />
                  <Route path="addresses" element={<AccountAddresses />} />
                  <Route path="payment-methods" element={<AccountPaymentMethods />} />
                  <Route path="returns" element={<AccountReturns />} />
                  <Route path="invoices" element={<AccountInvoices />} />
                  <Route path="wishlist" element={<AccountWishlist />} />
                  <Route path="settings" element={<AccountSettings />} />
                </Route>

                {/* ADMIN ROUTES - Using AdminLayout */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireRole="admin">
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="categories" element={<CategoriesPage />} />
                </Route>
                    
                    {/* 
                      CATCH-ALL ROUTES
                      
                      Manejo de rutas no encontradas
                    */}
                    <Route 
                      path="/404" 
                      element={
                        <div className="min-h-screen flex items-center justify-center">
                          <div className="text-center">
                            <h1 className="text-4xl font-bold text-gray-900 mb-4">
                              404 - Página no encontrada
                            </h1>
                            <p className="text-gray-600 mb-8">
                              La página que buscas no existe.
                            </p>
                            <a 
                              href="/" 
                              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                            >
                              Volver al inicio
                            </a>
                          </div>
                        </div>
                      } 
                    />
                    
                    {/* Redirect all unknown routes to 404 */}
                    <Route 
                      path="*" 
                      element={<Navigate to="/404" replace />} 
                    />
              </Routes>
            </Suspense>
            </CartProvider>
          </ToastProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
