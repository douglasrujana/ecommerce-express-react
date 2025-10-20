Requisitos que entiendo:
- Autenticación con JWT - Sistema propio de tokens
- Arquitectura desacoplada - Usar interfaces/abstracciones para que sea intercambiable
- Patrón Strategy - Poder cambiar el proveedor de auth (JWT → Clerk) sin cambiar el código de negocio
- Registro y Login - Endpoints básicos de autenticación
- Middleware genérico - Que funcione con cualquier proveedor
- Auth: JWT con claims por rol

server/src/
├── features/
│   └── auth/
│       ├── auth.interface.ts          # Contrato de autenticación
│       ├── auth.service.ts            # Servicio abstracto
│       ├── providers/
│       │   ├── jwt.provider.ts        # Implementación JWT
│       │   └── clerk.provider.ts      # Implementación Clerk (futuro)
│       ├── auth.controller.ts         # Controlador HTTP
│       ├── auth.routes.ts             # Rutas
│       └── auth.middleware.ts         # Middleware genérico

npx prisma generate
npx prisma migrate dev --name add-auth-fields
npm run auth:create-admin
npm run dev

curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin123!"}'
  
  curl -X GET http://localhost:3001/api/admin/categories -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtZ3lrbWxqYzAwMDBoeXVzMXhjeWxqcXEiLCJlbWFpbCI6ImFkbWluQGV4YW1wbGUuY29tIiwicm9sZSI6ImFkbWluIiwicGVybWlzc2lvbnMiOlsiY2F0ZWdvcmllczpyZWFkIiwiY2F0ZWdvcmllczp3cml0ZSIsImNhdGVnb3JpZXM6ZGVsZXRlIiwicHJvZHVjdHM6cmVhZCIsInByb2R1Y3RzOndyaXRlIiwicHJvZHVjdHM6ZGVsZXRlIiwib3JkZXJzOnJlYWQiLCJvcmRlcnM6d3JpdGUiLCJ1c2VyczpyZWFkIiwidXNlcnM6d3JpdGUiXSwiaWF0IjoxNzYwOTMwNzU4LCJleHAiOjE3NjA5MzE2NTh9.-vHfXTbpQhqLnPaNeRfcWH1HMXmb81vK_KEhPwEgBVs"



┌─────────────────────────────────────────┐
│   Frontend (React)                      │
│   - Guarda token en localStorage        │
│   - Envía en header Authorization       │
└──────────────┬──────────────────────────┘
               │ HTTP Request
               │ Authorization: Bearer TOKEN
               ▼
┌─────────────────────────────────────────┐
│   Auth Middleware                       │
│   - Verifica token JWT                  │
│   - Decodifica claims (role, perms)     │
│   - Agrega req.user                     │
└──────────────┬──────────────────────────┘
               │ req.user = { id, email, role, permissions }
               ▼
┌─────────────────────────────────────────┐
│   Role Middleware (requireAdmin)        │
│   - Verifica role === 'admin'           │
│   - Permite o rechaza acceso            │
└──────────────┬──────────────────────────┘
               │ Autorizado
               ▼
┌─────────────────────────────────────────┐
│   Category Controller                   │
│   - Ejecuta lógica de negocio           │
│   - Retorna datos                       │
└─────────────────────────────────────────┘

# 🎓 Conceptos Demostrados
✅ JWT Authentication con claims
✅ RBAC (Role-Based Access Control)
✅ PBAC (Permission-Based Access Control)
✅ Strategy Pattern (proveedores intercambiables)
✅ Dependency Inversion (depende de abstracciones)
✅ SOLID Principles (todos aplicados)
✅ Clean Architecture (capas bien definidas)
✅ Security Best Practices (bcrypt, JWT, middleware)
