# 🚀 Instrucciones de Setup - Sistema de Autenticación

## ⚠️ IMPORTANTE: Detener el Servidor Primero

Antes de continuar, **DETÉN el servidor** presionando `Ctrl+C` en la terminal donde está corriendo.

## 📋 Pasos para Completar el Setup

### 1. Generar Cliente de Prisma
```bash
cd server
npx prisma generate
```

### 2. Crear Migración de Base de Datos
```bash
npx prisma migrate dev --name add-auth-fields
```

Esto creará la tabla `users` con los siguientes campos:
- `id` - Identificador único
- `email` - Email único
- `password` - Contraseña hasheada
- `name` - Nombre completo
- `role` - Rol del usuario (user, admin, moderator)
- `permissions` - JSON array de permisos
- `isActive` - Estado activo/inactivo
- `emailVerified` - Email verificado
- `lastLoginAt` - Último login
- `createdAt`, `updatedAt` - Timestamps

### 3. Crear Usuario Administrador
```bash
npm run auth:create-admin
```

Esto creará un usuario admin con:
- **Email**: `admin@example.com`
- **Password**: `Admin123!`
- **Role**: `admin`
- **Permisos**: Todos los permisos del sistema

### 4. Reiniciar el Servidor
```bash
npm run dev
```

## ✅ Verificar que Todo Funciona

### 1. Verificar que el servidor inició correctamente
Deberías ver en la consola:
```
✅ Database connected
✅ Auth models ready
🚀 Server running on port 3001
```

### 2. Probar Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin123!"}'
```

Deberías recibir:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "admin@example.com",
      "role": "admin",
      "permissions": [...]
    },
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc...",
      "expiresIn": 900
    }
  }
}
```

### 3. Probar Endpoint Protegido
Copia el `accessToken` del paso anterior y úsalo:

```bash
curl -X GET http://localhost:3001/api/admin/categories \
  -H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"
```

Deberías recibir la lista de categorías (o un array vacío si no hay categorías).

## 🎯 Endpoints Disponibles

### Autenticación (Públicos)
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/refresh` - Refrescar token
- `GET /api/auth/verify` - Verificar token

### Autenticación (Protegidos)
- `GET /api/auth/me` - Obtener usuario actual
- `POST /api/auth/logout` - Cerrar sesión

### Categorías (Protegidos - Requiere Admin)
- `GET /api/admin/categories` - Listar categorías
- `POST /api/admin/categories` - Crear categoría
- `PUT /api/admin/categories/:id` - Actualizar categoría
- `DELETE /api/admin/categories/:id` - Eliminar categoría
- `GET /api/admin/categories/hierarchy` - Jerarquía de categorías
- `GET /api/admin/categories/stats` - Estadísticas

## 🔧 Troubleshooting

### Error: "Cannot find package 'sequelize'"
✅ **RESUELTO**: Ahora usa Prisma en lugar de Sequelize

### Error: "EPERM: operation not permitted"
**Solución**: Detén el servidor antes de ejecutar `prisma generate`

### Error: "Invalid token" o "No token provided"
**Solución**: Asegúrate de incluir el header `Authorization: Bearer TOKEN`

### Error: "User not found" al hacer login
**Solución**: Ejecuta `npm run auth:create-admin` para crear el usuario admin

### Error: "Database connection failed"
**Solución**: Verifica que MySQL esté corriendo y que la variable `DATABASE_URL` en `.env` sea correcta

## 📚 Documentación Adicional

- `AUTHENTICATION_COMPLETE.md` - Guía completa del sistema
- `server/AUTH_SETUP.md` - Documentación técnica detallada

## 🎉 ¡Listo!

Una vez completados estos pasos, tendrás:
- ✅ Sistema de autenticación JWT funcionando
- ✅ Usuario admin creado
- ✅ Rutas de categorías protegidas
- ✅ Sistema de roles y permisos activo

Ahora puedes:
1. Crear más usuarios con diferentes roles
2. Proteger otras rutas con los middleware de autenticación
3. Implementar el frontend para usar el sistema de auth
4. Cambiar a otro proveedor (Clerk, Auth0) si lo deseas

---

**¿Necesitas ayuda?** Revisa la documentación completa en `AUTHENTICATION_COMPLETE.md`
