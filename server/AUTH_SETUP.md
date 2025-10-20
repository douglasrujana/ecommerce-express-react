# Sistema de Autenticación JWT - Setup

## ✅ Implementación Completada

Se ha implementado un sistema de autenticación JWT completamente desacoplado con las siguientes características:

### 🏗️ Arquitectura

- **Patrón Strategy**: Proveedor de autenticación intercambiable
- **Interface desacoplada**: `IAuthProvider` permite cambiar entre JWT, Clerk, Auth0, etc.
- **Claims con roles**: Admin, Moderator, User
- **Permisos granulares**: Sistema de permisos por recurso

### 📁 Archivos Creados

```
server/src/features/auth/
├── auth.interface.ts          # Contrato de autenticación
├── auth.service.ts            # Servicio desacoplado
├── auth.controller.ts         # Controlador HTTP
├── auth.routes.ts             # Endpoints REST
├── auth.middleware.ts         # Middleware genérico
├── models/
│   ├── user.model.ts          # Modelo de usuario con roles
│   └── index.ts               # Sincronización de modelos
└── providers/
    └── jwt.provider.ts        # Implementación JWT
```

### 🔐 Endpoints Disponibles

#### Públicos
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/refresh` - Refrescar token
- `GET /api/auth/verify` - Verificar token

#### Protegidos
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener usuario actual

### 🛡️ Middleware Disponibles

```typescript
// Autenticación
authenticate                    // Requiere token válido
optionalAuthenticate           // Token opcional

// Roles
requireRole(role)              // Requiere rol específico
requireAdmin                   // Requiere rol admin
requireModerator              // Requiere moderador o admin

// Permisos
requirePermission(perm)        // Requiere permiso específico
requireAllPermissions(...perms) // Requiere todos los permisos (AND)
requireAnyPermission(...perms)  // Requiere al menos uno (OR)

// Utilidades
requireOwnership(field)        // Verifica ownership del recurso
```

### 📦 Dependencias Requeridas

Instalar las siguientes dependencias:

```bash
cd server
npm install jsonwebtoken bcrypt
npm install --save-dev @types/jsonwebtoken @types/bcrypt
```

### 🔧 Variables de Entorno

Agregar al archivo `.env`:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

### 🚀 Uso en Rutas

#### Ejemplo: Proteger rutas de categorías

```typescript
import { authenticate, requireAdmin, requirePermission } from '../auth/auth.middleware.js';

// Ruta pública
router.get('/categories', categoryController.getAll);

// Ruta protegida (requiere autenticación)
router.get('/categories/my', authenticate, categoryController.getMy);

// Ruta admin (requiere rol admin)
router.post('/categories', authenticate, requireAdmin, categoryController.create);

// Ruta con permiso específico
router.delete('/categories/:id', 
  authenticate, 
  requirePermission('categories:delete'),
  categoryController.delete
);
```

### 🔄 Cambiar Proveedor de Autenticación

Para cambiar de JWT a otro proveedor (ej: Clerk):

1. Crear nuevo provider que implemente `IAuthProvider`:

```typescript
// providers/clerk.provider.ts
export class ClerkAuthProvider implements IAuthProvider {
  async register(data: RegisterData) { /* ... */ }
  async login(data: LoginData) { /* ... */ }
  // ... implementar todos los métodos
}
```

2. Cambiar el proveedor en `auth.service.ts`:

```typescript
import { clerkAuthProvider } from './providers/clerk.provider.js';
export const authService = new AuthService(clerkAuthProvider);
```

3. ¡Listo! Todo el código de negocio sigue funcionando sin cambios.

### 🎯 Roles y Permisos por Defecto

#### Admin
- `categories:read`, `categories:write`, `categories:delete`
- `products:read`, `products:write`, `products:delete`
- `orders:read`, `orders:write`
- `users:read`, `users:write`

#### Moderator
- `categories:read`, `categories:write`
- `products:read`, `products:write`
- `orders:read`

#### User
- `categories:read`
- `products:read`
- `orders:read`

### 📝 Ejemplo de Registro y Login

#### Registrar usuario

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePass123!",
    "name": "Admin User",
    "role": "admin"
  }'
```

#### Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePass123!"
  }'
```

#### Usar token en requests

```bash
curl -X GET http://localhost:3001/api/admin/categories \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### ✅ Integración Completada

El sistema de autenticación ya está integrado con:
- ✅ Rutas de categorías (`/api/admin/categories`)
- ✅ Middleware de autenticación actualizado
- ✅ Verificación de roles y permisos
- ✅ Modelo de usuario sincronizado con la base de datos

### 🔄 Próximos Pasos

1. Instalar dependencias: `npm install jsonwebtoken bcrypt`
2. Configurar variables de entorno en `.env`
3. Reiniciar el servidor
4. Crear un usuario admin
5. Probar los endpoints de categorías con autenticación

### 🎓 Conceptos Implementados

- ✅ **Strategy Pattern**: Proveedores intercambiables
- ✅ **Dependency Inversion**: Depende de abstracciones (IAuthProvider)
- ✅ **Single Responsibility**: Cada clase tiene una responsabilidad
- ✅ **Open/Closed**: Abierto a extensión (nuevos providers), cerrado a modificación
- ✅ **JWT con Claims**: Roles y permisos en el token
- ✅ **RBAC**: Role-Based Access Control
- ✅ **PBAC**: Permission-Based Access Control
