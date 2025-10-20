/**
 * ACCOUNT WISHLIST - Lista de Favoritos
 */

import { Card } from '../../components/ui';

export default function AccountWishlist() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mis Favoritos</h1>
        <p className="text-gray-600 mt-1">Productos que te gustan</p>
      </div>

      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No tienes productos favoritos</p>
        </div>
      </Card>
    </div>
  );
}
