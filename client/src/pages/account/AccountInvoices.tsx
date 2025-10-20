/**
 * ACCOUNT INVOICES - Facturas
 */

import { Card } from '../../components/ui';

export default function AccountInvoices() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Facturas</h1>
        <p className="text-gray-600 mt-1">Descarga tus facturas y comprobantes</p>
      </div>

      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No tienes facturas disponibles</p>
        </div>
      </Card>
    </div>
  );
}
