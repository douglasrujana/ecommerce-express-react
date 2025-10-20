/**
 * ACCOUNT RETURNS - Devoluciones
 */

import { Card } from '../../components/ui';

export default function AccountReturns() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Devoluciones</h1>
        <p className="text-gray-600 mt-1">Gestiona tus solicitudes de devolución</p>
      </div>

      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No tienes devoluciones activas</p>
        </div>
      </Card>
    </div>
  );
}
