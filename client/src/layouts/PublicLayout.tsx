/**
 * PUBLIC LAYOUT - Layout para la Tienda Pública
 * 
 * Layout con header, contenido principal y footer.
 * Usado para todas las páginas públicas (home, productos, checkout, etc.)
 */

import { Outlet } from 'react-router-dom';
import { PublicHeader } from '../components/public/PublicHeader';
import { PublicFooter } from '../components/public/PublicFooter';

export function PublicLayout() {
  return (
    <div className="public-layout min-h-screen flex flex-col">
      {/* Header */}
      <PublicHeader />

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <PublicFooter />
    </div>
  );
}
