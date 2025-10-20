/**
 * ACCOUNT SETTINGS - Configuración de Cuenta (Profile)
 */

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, Input } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';

export default function AccountSettings() {
  const { user } = useAuth();
  const { success: showSuccess } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // TODO: Implement update logic
    setTimeout(() => {
      showSuccess('Configuración actualizada exitosamente');
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración de Cuenta</h1>
        <p className="text-gray-600 mt-1">Actualiza tu información personal</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Información Personal
          </h2>
          <div className="space-y-4">
            <Input
              label="Nombre Completo"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
        </Card>

        {/* Change Password */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Cambiar Contraseña
          </h2>
          <div className="space-y-4">
            <Input
              label="Contraseña Actual"
              type="password"
              value={formData.currentPassword}
              onChange={(e) =>
                setFormData({ ...formData, currentPassword: e.target.value })
              }
            />
            <Input
              label="Nueva Contraseña"
              type="password"
              value={formData.newPassword}
              onChange={(e) =>
                setFormData({ ...formData, newPassword: e.target.value })
              }
            />
            <Input
              label="Confirmar Nueva Contraseña"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" isLoading={loading}>
            Guardar Cambios
          </Button>
        </div>
      </form>
    </div>
  );
}
