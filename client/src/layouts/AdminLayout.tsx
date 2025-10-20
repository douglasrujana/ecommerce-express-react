/**
 * ADMIN LAYOUT - Layout Principal del Panel de Administración
 * 
 * Layout con sidebar lateral, topbar superior y área de contenido principal.
 * Responsive con sidebar colapsable y menú hamburguesa en móvil.
 */

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { AdminTopbar } from '../components/admin/AdminTopbar';

export function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleToggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="admin-layout min-h-screen bg-gray-50">
      {/* Sidebar */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onToggle={handleToggleSidebar}
        onClose={handleCloseMobileMenu}
      />

      {/* Main Content Area */}
      <div
        className={`admin-content transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        {/* Topbar */}
        <AdminTopbar
          onMenuToggle={handleToggleMobileMenu}
          sidebarCollapsed={sidebarCollapsed}
        />

        {/* Page Content */}
        <main className="admin-main p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={handleCloseMobileMenu}
        />
      )}
    </div>
  );
}
