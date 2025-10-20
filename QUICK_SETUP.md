# ⚡ Quick Setup - Copiar y Pegar

## 🎯 Comandos para Ejecutar (en orden)

### 1. Navegar a la carpeta del servidor
```bash
cd server
```

### 2. Generar cliente de Prisma
```bash
npx prisma generate
```

### 3. Crear migración de base de datos
```bash
npx prisma migrate dev --name add-auth-fields
```

### 4. Crear usuario administrador
```bash
npm run auth:create-admin
```

### 5. Iniciar el servidor
```bash
npm run dev
```

## ✅ Verificar que funciona

### Probar login (en otra terminal)
```bash
curl -X POST http://localhost:3001/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@example.com\",\"password\":\"Admin123!\"}"
```

### Copiar el accessToken de la respuesta y probar endpoint protegido
```bash
curl -X GET http://localhost:3001/api/admin/categories -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 🎉 ¡Listo!

Si todo funciona, verás:
- ✅ Login exitoso con tokens
- ✅ Acceso a endpoints de categorías
- ✅ Sistema de autenticación funcionando

---

**Credenciales del Admin:**
- Email: `admin@example.com`
- Password: `Admin123!`
