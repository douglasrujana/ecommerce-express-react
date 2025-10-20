/**
 * ACCOUNT PAYMENT METHODS - Métodos de Pago
 */

import { Card, Button } from '../../components/ui';
import { PlusIcon } from '@heroicons/react/24/outline';

export default function AccountPaymentMethods() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Métodos de Pago</h1>
          <p className="text-gray-600 mt-1">Gestiona tus tarjetas y formas de pago</p>
        </div>
        <Button icon={<PlusIcon className="w-5 h-5" />}>
          Agregar Método
        </Button>
      </div>

      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No tienes métodos de pago guardados</p>
        </div>
      </Card>
    </div>
  );
}
