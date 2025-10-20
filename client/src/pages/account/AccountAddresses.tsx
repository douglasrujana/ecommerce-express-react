/**
 * ACCOUNT ADDRESSES - Gestión de Direcciones
 */

import { Card, Button } from '../../components/ui';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function AccountAddresses() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Direcciones</h1>
          <p className="text-gray-600 mt-1">Gestiona tus direcciones de envío</p>
        </div>
        <Button icon={<PlusIcon className="w-5 h-5" />}>
          Nueva Dirección
        </Button>
      </div>

      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No tienes direcciones guardadas</p>
          <Button variant="primary" className="mt-4">
            Agregar Primera Dirección
          </Button>
        </div>
      </Card>
    </div>
  );
}
