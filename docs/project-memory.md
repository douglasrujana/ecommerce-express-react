# 📋 Project Memory - E-commerce Express React

> **Documento de Memoria del Proyecto**  
> Creado: 15 de Octubre, 2025  
> Última actualización: 15 de Octubre, 2025  
> Estado: Backend MVP Completado, Frontend Pendiente

## 🎯 Visión General del Proyecto

### Propósito
Mini e-commerce MVP desarrollado como proyecto de portafolio para demostrar conocimientos en:
- **Backend**: Node.js, Express, TypeScript, Prisma, MySQL
- **Frontend**: React, Vite, TypeScript, Clerk Auth
- **Arquitectura**: Clean Architecture, Monorepo, Feature-Sliced Design
- **Validación**: Zod para type safety end-to-end
- **Testing**: Vitest, Playwright

### Stack Tecnológico Implementado
```
Monorepo (Turborepo)
├── client/     # React + Vite + TypeScript (PENDIENTE)
├── server/     # Node.js + Express + Prisma (✅ COMPLETADO)
├── shared/     # Zod schemas compartidos (✅ COMPLETADO)
└── docs/       # Documentación del proyecto
```

---

## 📦 Stack Completo y Dependencias

### 🏗️ Monorepo Setup
```bash
# 1. Inicializar proyecto raíz
npm init -y
npm install -D turbo@^1.10.0
npm install typescript@^5.9.3

# 2. Configurar workspaces en package.json
"workspaces": ["client", "server", "shared"]
```

### 🔧 Shared Package (Validación y Tipos)
```bash
cd shared
npm init -y

# Dependencias principales
npm install zod@^4.1.12

# Dependencias de desarrollo
npm install -D typescript@^5.9.3
```

**Propósito**: Schemas de Zod y tipos compartidos entre frontend y backend

### 🖥️ Server Package (Backend API)
```bash
cd server
npm init -y

# 1. CORE FRAMEWORK
npm install express@^5.1.0
npm install @types/express@^5.0.3

# 2. TYPESCRIPT RUNTIME
npm install -D tsx@^4.20.6
npm install -D typescript@^5.9.3
npm install -D @types/node@^24.7.2

# 3. DATABASE & ORM
npm install @prisma/client@^6.17.1
npm install -D prisma@^6.17.1

# 4. AUTHENTICATION
npm install @clerk/clerk-sdk-node@^4.13.23

# 5. MIDDLEWARE & UTILITIES
npm install cors@^2.8.5
npm install @types/cors@^2.8.19
npm install dotenv@^17.2.3

# 6. CACHING (Preparado para futuro)
npm install ioredis@^5.8.1

# 7. TESTING
npm install -D vitest@^3.2.4
npm install -D @playwright/test@^1.56.0

# 8. PERFORMANCE TESTING
npm install -D artillery@^2.0.26
npm install -D k6@^0.0.0

# 9. LEGACY TOOLS (Opcional)
npm install -D ts-node-dev@^2.0.0

# 10. WORKSPACE DEPENDENCY
npm install shared@*
```

### 🌐 Client Package (Frontend React)
```bash
cd client
npm create vite@latest . --template react-ts

# 1. CORE REACT
# Ya incluido: react@^19.1.1, react-dom@^19.1.1

# 2. ROUTING
npm install react-router-dom@^7.9.4
npm install -D @types/react-router-dom@^5.3.3

# 3. STATE MANAGEMENT
npm install zustand@^5.0.8

# 4. HTTP CLIENT
npm install axios@^1.12.2

# 5. AUTHENTICATION
npm install @clerk/clerk-react@^5.52.0

# 6. TESTING
npm install -D @testing-library/react@^16.3.0
npm install -D @playwright/test@^1.56.0
npm install -D vitest@^3.2.4
npm install -D jsdom@^27.0.0

# 7. PERFORMANCE TESTING
npm install lighthouse@^13.0.0

# 8. LINTING
npm install -D eslint@^9.36.0
npm install -D @eslint/js@^9.36.0
npm install -D eslint-plugin-react-hooks@^5.2.0
npm install -D eslint-plugin-react-refresh@^0.4.22
npm install -D typescript-eslint@^8.45.0
npm install -D globals@^16.4.0

# 9. BUILD TOOLS
# Ya incluido: vite@^7.1.7, @vitejs/plugin-react@^5.0.4

# 10. TYPESCRIPT
npm install -D typescript@~5.9.3
npm install -D @types/react@^19.1.16
npm install -D @types/react-dom@^19.1.9
npm install -D @types/node@^24.6.0
```

---

## 🔄 Orden de Instalación Recomendado

### Paso 1: Setup Inicial del Monorepo
```bash
# 1. Crear directorio del proyecto
mkdir ecommerce-express-react
cd ecommerce-express-react

# 2. Inicializar package.json raíz
npm init -y

# 3. Instalar Turborepo
npm install -D turbo@^1.10.0

# 4. Instalar TypeScript global
npm install typescript@^5.9.3

# 5. Configurar workspaces en package.json
# Editar manualmente: "workspaces": ["client", "server", "shared"]

# 6. Crear turbo.json
```

### Paso 2: Shared Package (Primero - Otros dependen de este)
```bash
# 1. Crear directorio
mkdir shared && cd shared

# 2. Inicializar
npm init -y

# 3. Instalar dependencias
npm install zod@^4.1.12
npm install -D typescript@^5.9.3

# 4. Configurar package.json exports
# 5. Crear estructura src/schemas/
# 6. Implementar schemas de Zod
```

### Paso 3: Server Package (Backend)
```bash
# 1. Crear directorio
mkdir server && cd server

# 2. Inicializar
npm init -y

# 3. Instalar en orden de dependencia:

# Core framework
npm install express@^5.1.0 @types/express@^5.0.3

# TypeScript runtime
npm install -D tsx@^4.20.6 typescript@^5.9.3 @types/node@^24.7.2

# Database
npm install @prisma/client@^6.17.1
npm install -D prisma@^6.17.1

# Middleware
npm install cors@^2.8.5 @types/cors@^2.8.19 dotenv@^17.2.3

# Auth
npm install @clerk/clerk-sdk-node@^4.13.23

# Testing
npm install -D vitest@^3.2.4 @playwright/test@^1.56.0

# Workspace dependency (ÚLTIMO)
npm install shared@*
```

### Paso 4: Client Package (Frontend)
```bash
# 1. Crear con Vite
npm create vite@latest client -- --template react-ts

# 2. Entrar al directorio
cd client

# 3. Instalar dependencias base
npm install

# 4. Instalar adicionales:
npm install react-router-dom@^7.9.4 zustand@^5.0.8 axios@^1.12.2
npm install @clerk/clerk-react@^5.52.0
npm install lighthouse@^13.0.0

# 5. Testing adicional
npm install -D @testing-library/react@^16.3.0 jsdom@^27.0.0

# 6. Types adicionales
npm install -D @types/react-router-dom@^5.3.3
```

### Paso 5: Configuración Final
```bash
# Desde la raíz del proyecto
npm install  # Instala todas las dependencias de workspaces

# Configurar Prisma
cd server
npx prisma init
# Editar schema.prisma
npx prisma generate
npx prisma migrate dev --name "initial"
npm run prisma:seed
```

---

## 🎯 Dependencias por Categoría

### 📊 **Runtime Dependencies (Producción)**

#### Server:
- **Framework**: `express@^5.1.0`
- **Database**: `@prisma/client@^6.17.1`
- **Auth**: `@clerk/clerk-sdk-node@^4.13.23`
- **Middleware**: `cors@^2.8.5`, `dotenv@^17.2.3`
- **Cache**: `ioredis@^5.8.1`
- **Workspace**: `shared@*`

#### Client:
- **React**: `react@^19.1.1`, `react-dom@^19.1.1`
- **Routing**: `react-router-dom@^7.9.4`
- **State**: `zustand@^5.0.8`
- **HTTP**: `axios@^1.12.2`
- **Auth**: `@clerk/clerk-react@^5.52.0`
- **Performance**: `lighthouse@^13.0.0`

#### Shared:
- **Validation**: `zod@^4.1.12`

### 🛠️ **Development Dependencies**

#### Global:
- **Monorepo**: `turbo@^1.10.0`
- **TypeScript**: `typescript@^5.9.3`

#### Server:
- **Runtime**: `tsx@^4.20.6`
- **Database**: `prisma@^6.17.1`
- **Testing**: `vitest@^3.2.4`, `@playwright/test@^1.56.0`
- **Performance**: `artillery@^2.0.26`, `k6@^0.0.0`
- **Types**: `@types/express@^5.0.3`, `@types/cors@^2.8.19`, `@types/node@^24.7.2`

#### Client:
- **Build**: `vite@^7.1.7`, `@vitejs/plugin-react@^5.0.4`
- **Testing**: `@testing-library/react@^16.3.0`, `jsdom@^27.0.0`
- **Linting**: `eslint@^9.36.0`, `typescript-eslint@^8.45.0`
- **Types**: `@types/react@^19.1.16`, `@types/react-dom@^19.1.9`

---

## ⚠️ Notas Importantes sobre Dependencias

### Versiones Específicas Usadas:
- **React 19**: Versión más reciente con nuevas features
- **Express 5**: Versión más reciente con mejor TypeScript support
- **Prisma 6**: Última versión estable
- **Zod 4**: Para validación runtime + TypeScript

### Dependencias Críticas:
1. **shared@\***: Debe instalarse DESPUÉS de crear el workspace shared
2. **@prisma/client**: Debe generarse con `prisma generate`
3. **tsx**: Reemplaza ts-node para mejor performance

### Comandos de Verificación:
```bash
# Verificar instalación
npm list --depth=0

# Verificar workspaces
npm run dev

# Verificar Prisma
cd server && npm run prisma:check
```

---

## ✅ Estado Actual - Lo que YA ESTÁ HECHO

### 🏗️ Arquitectura Backend (100% Completado)

#### Estructura Implementada:
```
server/src/
├── features/                    # ✅ Arquitectura por features
│   ├── products/               # ✅ Feature completa
│   │   ├── product.controller.ts
│   │   ├── product.service.ts
│   │   ├── product.routes.ts
│   │   ├── product.types.ts
│   │   └── product.validation.ts
│   └── categories/             # ✅ Feature completa
│       ├── category.controller.ts
│       ├── category.service.ts
│       ├── category.routes.ts
│       ├── category.types.ts
│       └── category.validation.ts
├── middlewares/                # ✅ Middlewares globales
│   ├── validate.middleware.ts  # Validación con Zod
│   ├── error.handler.ts       # Manejo global de errores
│   └── auth.middleware.ts     # Auth con Clerk (preparado)
├── config/                    # ✅ Configuración
│   └── index.ts              # Variables de entorno
├── utils/                    # ✅ Utilidades
│   └── prisma-diagnostics.ts # Diagnóstico de Prisma
├── app.ts                   # ✅ Configuración Express
└── generated/prisma/        # ✅ Cliente Prisma generado
```

#### Base de Datos (100% Completada)
- **✅ Prisma Schema**: Modelos User, Category, Product, Order, OrderItem
- **✅ Migraciones**: Schema aplicado a MySQL
- **✅ Seed Data**: 4 categorías, 8 productos de prueba
- **✅ Relaciones**: Foreign keys y constraints configurados

#### API Endpoints Funcionando:
```
✅ GET  /                        # Info de la API
✅ GET  /api/health              # Health check
✅ GET  /api/products            # Listar productos
✅ GET  /api/products/:id        # Producto por ID
✅ GET  /api/products/search?q=  # Buscar productos
✅ GET  /api/products/category/:id # Productos por categoría
✅ POST /api/products            # Crear producto
✅ PUT  /api/products/:id        # Actualizar producto
✅ DELETE /api/products/:id      # Eliminar producto
✅ GET  /api/categories          # Listar categorías
✅ GET  /api/categories/:id      # Categoría por ID
✅ POST /api/categories          # Crear categoría
✅ PUT  /api/categories/:id      # Actualizar categoría
✅ DELETE /api/categories/:id    # Eliminar categoría
```

#### Validación y Tipos (100% Completado)
- **✅ Shared Package**: Zod schemas en `shared/src/schemas/`
- **✅ Type Safety**: Tipos inferidos automáticamente
- **✅ Validation Middleware**: Validación automática de requests
- **✅ Error Handling**: Manejo específico de errores Prisma y Zod

### 🔧 Configuración del Entorno
```bash
# Variables de entorno configuradas
DATABASE_URL="mysql://root@localhost:3306/ecommerce_playground"
CLERK_SECRET_KEY="sk_test_development_key_placeholder"
CLERK_PUBLISHABLE_KEY="pk_test_development_key_placeholder"
PORT=3001
NODE_ENV=development
```

### 📊 Scripts Disponibles
```json
{
  "dev": "turbo run dev",                    # ✅ Funciona
  "prisma:generate": "prisma generate",     # ✅ Funciona
  "prisma:migrate": "prisma migrate dev",   # ✅ Funciona
  "prisma:seed": "tsx prisma/seed.ts",      # ✅ Funciona
  "prisma:check": "tsx src/utils/prisma-diagnostics.ts", # ✅ Funciona
  "db:setup": "npm run prisma:generate && npm run prisma:migrate && npm run prisma:seed" # ✅ Funciona
}
```

---

## 🚧 Lo que FALTA POR HACER

### 1. Frontend React (0% - PENDIENTE COMPLETO)

#### Estructura Planeada:
```
client/src/
├── pages/                     # 🔄 PENDIENTE
│   ├── HomePage.tsx
│   ├── ProductDetailPage.tsx
│   ├── CartPage.tsx
│   ├── CheckoutPage.tsx
│   └── ProfilePage.tsx
├── components/               # 🔄 PENDIENTE
│   ├── products/
│   ├── cart/
│   └── layout/
├── services/                # 🔄 PENDIENTE
│   ├── api.ts
│   └── products.api.ts
├── hooks/                   # 🔄 PENDIENTE
│   ├── useProducts.ts
│   └── useCart.ts
├── store/                   # 🔄 PENDIENTE
│   └── cart.store.ts       # Zustand para carrito
└── App.tsx                 # 🔄 PENDIENTE
```

#### Tecnologías a Implementar:
- **React 19** + **TypeScript**
- **Vite** como build tool
- **React Router** para navegación
- **TanStack Query** para estado del servidor
- **Zustand** para estado del carrito
- **Clerk** para autenticación
- **TailwindCSS** para estilos

### 2. Autenticación Completa (30% - PARCIAL)

#### Lo que está hecho:
- ✅ Middleware de auth preparado
- ✅ Configuración de Clerk en variables de entorno
- ✅ Modelo User en Prisma

#### Lo que falta:
- 🔄 Integración real con Clerk
- 🔄 Webhook para sincronizar usuarios
- 🔄 Protección de rutas admin
- 🔄 Componentes de auth en frontend

### 3. Features Adicionales (0% - PENDIENTE)

#### Orders Feature:
```
server/src/features/orders/
├── order.controller.ts      # 🔄 PENDIENTE
├── order.service.ts         # 🔄 PENDIENTE
├── order.routes.ts          # 🔄 PENDIENTE
├── order.types.ts           # 🔄 PENDIENTE
└── order.validation.ts      # 🔄 PENDIENTE
```

#### Users Feature:
```
server/src/features/users/
├── user.controller.ts       # 🔄 PENDIENTE
├── user.service.ts          # 🔄 PENDIENTE
├── user.routes.ts           # 🔄 PENDIENTE
└── user.validation.ts       # 🔄 PENDIENTE
```

### 4. Testing (0% - PENDIENTE)
- 🔄 Unit tests con Vitest
- 🔄 Integration tests para API
- 🔄 E2E tests con Playwright
- 🔄 Performance tests

### 5. Deployment (0% - PENDIENTE)
- 🔄 Docker configuration
- 🔄 CI/CD pipeline
- 🔄 Production environment setup
- 🔄 Database hosting (PlanetScale, Railway, etc.)

---

## 🎯 Próximos Pasos Recomendados

### Fase 1: Frontend Básico (Prioridad Alta)
1. **Configurar estructura base del cliente**
   - Layout principal (Navbar, Footer)
   - Sistema de ruteo con React Router
   - Configuración de TailwindCSS

2. **Implementar páginas principales**
   - HomePage con lista de productos
   - ProductDetailPage
   - Integración con API usando TanStack Query

3. **Estado del carrito**
   - Store de Zustand
   - Componentes de carrito
   - Persistencia en localStorage

### Fase 2: Autenticación (Prioridad Media)
1. **Integración completa con Clerk**
   - Configurar claves reales
   - Webhook de sincronización
   - Protección de rutas

2. **Features de usuario**
   - Perfil de usuario
   - Historial de órdenes
   - Gestión de cuenta

### Fase 3: Orders y Checkout (Prioridad Media)
1. **Backend de órdenes**
   - CRUD completo de orders
   - Lógica de checkout
   - Manejo de stock

2. **Frontend de checkout**
   - Proceso de compra
   - Confirmación de orden
   - Historial de compras

### Fase 4: Testing y Deployment (Prioridad Baja)
1. **Testing completo**
2. **Deployment a producción**
3. **Monitoring y analytics**

---

## 🔧 Comandos Importantes para Recordar

### Desarrollo
```bash
# Iniciar todo el proyecto
npm run dev

# Solo backend
cd server && npm run dev

# Solo frontend (cuando esté implementado)
cd client && npm run dev

# Resetear base de datos
cd server && npm run db:setup

# Verificar Prisma
cd server && npm run prisma:check
```

### Base de Datos
```bash
# Generar cliente Prisma
npx prisma generate

# Crear migración
npx prisma migrate dev --name "migration_name"

# Poblar con datos de prueba
npm run prisma:seed

# Abrir Prisma Studio
npx prisma studio
```

---

## 🐛 Problemas Conocidos y Soluciones

### 1. Error de Zod en Monorepo
**Problema**: `Cannot find module 'zod'`
**Solución**: Usar imports relativos desde shared
```typescript
import { z } from '../../../shared/src/index';
```

### 2. Error de Express Types
**Problema**: `NextFunction not exported`
**Solución**: Usar tipos de express directamente
```typescript
type NextFunction = express.NextFunction;
```

### 3. Puerto en Uso
**Problema**: `EADDRINUSE: Port already in use`
**Solución**: Cambiar puerto en `.env` o matar proceso
```bash
# Encontrar proceso
lsof -i :3001
# Matar proceso
kill -9 PID
```

---

## 📚 Recursos y Referencias

### Documentación
- [Prisma Docs](https://www.prisma.io/docs)
- [Zod Documentation](https://zod.dev)
- [Express.js Guide](https://expressjs.com)
- [Clerk Authentication](https://clerk.com/docs)
- [TanStack Query](https://tanstack.com/query)

### Arquitectura
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Feature-Sliced Design](https://feature-sliced.design)
- [12-Factor App](https://12factor.net)

---

## 🎓 Conceptos Clave para Entrevistas

### Backend
- **Clean Architecture**: Separación en capas (Controller, Service, Repository)
- **Middleware Pattern**: Cadena de responsabilidad en Express
- **Error Handling**: Manejo centralizado y específico
- **Type Safety**: End-to-end con TypeScript y Zod
- **ORM Patterns**: Prisma para type-safe database access

### Frontend (Planeado)
- **State Management**: Server state (TanStack Query) vs Client state (Zustand)
- **Component Architecture**: Atomic design principles
- **Authentication Flow**: JWT tokens con Clerk
- **Performance**: Code splitting, lazy loading

### DevOps
- **Monorepo**: Turborepo para gestión de workspaces
- **Environment Management**: Variables de entorno por ambiente
- **Database Migrations**: Versionado de schema con Prisma

---

## 📝 Notas Adicionales

### Decisiones Arquitectónicas Importantes
1. **Monorepo**: Facilita compartir tipos y validaciones
2. **Feature-based Structure**: Escalabilidad y mantenibilidad
3. **Zod en Shared**: Single source of truth para validaciones
4. **Prisma con Custom Output**: Mejor organización del código generado
5. **CUID para IDs**: Mejor que UUID para performance

### Mejoras Futuras Consideradas
- **Caching**: Redis para sesiones y queries frecuentes
- **Search**: Elasticsearch para búsqueda avanzada
- **Images**: Cloudinary para manejo de imágenes
- **Payments**: Stripe para procesamiento de pagos
- **Analytics**: Tracking de eventos de usuario

---

*Este documento debe actualizarse cada vez que se complete una fase o se tomen decisiones arquitectónicas importantes.*
---


## 📦 Stack Completo y Orden de Instalación

### 🏗️ **Monorepo Setup (Paso 1)**
```bash
# 1. Crear directorio del proyecto
mkdir ecommerce-express-react && cd ecommerce-express-react

# 2. Inicializar package.json raíz
npm init -y

# 3. Instalar Turborepo
npm install -D turbo@^1.10.0

# 4. Instalar TypeScript global
npm install typescript@^5.9.3

# 5. Configurar workspaces en package.json
# Editar: "workspaces": ["client", "server", "shared"]

# 6. Crear turbo.json con pipeline configuration
```

### 🔗 **Shared Package (Paso 2 - PRIMERO)**
```bash
# 1. Crear directorio
mkdir shared && cd shared

# 2. Inicializar
npm init -y

# 3. Instalar dependencias CORE
npm install zod@^4.1.12

# 4. Instalar dependencias de desarrollo
npm install -D typescript@^5.9.3

# 5. Configurar exports en package.json
# 6. Crear estructura src/schemas/
# 7. Implementar schemas de Zod
```

**Propósito**: Schemas de Zod y tipos compartidos entre frontend y backend

### 🖥️ **Server Package (Paso 3 - Backend)**
```bash
cd server && npm init -y

# ORDEN CRÍTICO DE INSTALACIÓN:

# 1. CORE FRAMEWORK
npm install express@^5.1.0
npm install -D @types/express@^5.0.3

# 2. TYPESCRIPT RUNTIME
npm install -D tsx@^4.20.6
npm install -D typescript@^5.9.3
npm install -D @types/node@^24.7.2

# 3. DATABASE & ORM
npm install @prisma/client@^6.17.1
npm install -D prisma@^6.17.1

# 4. AUTHENTICATION
npm install @clerk/clerk-sdk-node@^4.13.23

# 5. MIDDLEWARE & UTILITIES
npm install cors@^2.8.5
npm install -D @types/cors@^2.8.19
npm install dotenv@^17.2.3

# 6. CACHING (Preparado para futuro)
npm install ioredis@^5.8.1

# 7. TESTING FRAMEWORK
npm install -D vitest@^3.2.4
npm install -D @playwright/test@^1.56.0

# 8. PERFORMANCE TESTING
npm install -D artillery@^2.0.26
npm install -D k6@^0.0.0

# 9. LEGACY TOOLS (Opcional)
npm install -D ts-node-dev@^2.0.0

# 10. WORKSPACE DEPENDENCY (ÚLTIMO)
npm install shared@*
```

### 🌐 **Client Package (Paso 4 - Frontend)**
```bash
# 1. Crear con Vite template
npm create vite@latest client -- --template react-ts
cd client

# 2. Instalar dependencias base (ya incluidas)
npm install

# 3. ROUTING
npm install react-router-dom@^7.9.4
npm install -D @types/react-router-dom@^5.3.3

# 4. STATE MANAGEMENT
npm install zustand@^5.0.8

# 5. HTTP CLIENT
npm install axios@^1.12.2

# 6. AUTHENTICATION
npm install @clerk/clerk-react@^5.52.0

# 7. TESTING
npm install -D @testing-library/react@^16.3.0
npm install -D jsdom@^27.0.0

# 8. PERFORMANCE TESTING
npm install lighthouse@^13.0.0

# 9. LINTING (ya incluido con Vite)
# eslint@^9.36.0, typescript-eslint@^8.45.0, etc.

# 10. TYPES ADICIONALES
npm install -D @types/node@^24.6.0
```

---

## 🎯 **Dependencias por Categoría y Propósito**

### 📊 **Runtime Dependencies (Producción)**

#### **Monorepo Root:**
- `turbo@^1.10.0` - Monorepo task runner
- `typescript@^5.9.3` - TypeScript compiler global

#### **Server Runtime:**
- `express@^5.1.0` - Web framework
- `@prisma/client@^6.17.1` - Database ORM client
- `@clerk/clerk-sdk-node@^4.13.23` - Authentication
- `cors@^2.8.5` - Cross-origin resource sharing
- `dotenv@^17.2.3` - Environment variables
- `ioredis@^5.8.1` - Redis client (futuro)
- `shared@*` - Workspace dependency

#### **Client Runtime:**
- `react@^19.1.1` + `react-dom@^19.1.1` - React framework
- `react-router-dom@^7.9.4` - Client-side routing
- `zustand@^5.0.8` - State management
- `axios@^1.12.2` - HTTP client
- `@clerk/clerk-react@^5.52.0` - Authentication UI
- `lighthouse@^13.0.0` - Performance testing

#### **Shared Runtime:**
- `zod@^4.1.12` - Schema validation

### 🛠️ **Development Dependencies**

#### **Server Development:**
- `tsx@^4.20.6` - TypeScript execution
- `prisma@^6.17.1` - Database toolkit
- `vitest@^3.2.4` - Testing framework
- `@playwright/test@^1.56.0` - E2E testing
- `artillery@^2.0.26` + `k6@^0.0.0` - Load testing
- `@types/*` - TypeScript definitions

#### **Client Development:**
- `vite@^7.1.7` - Build tool
- `@vitejs/plugin-react@^5.0.4` - React plugin
- `@testing-library/react@^16.3.0` - React testing
- `eslint@^9.36.0` + plugins - Code linting
- `typescript-eslint@^8.45.0` - TypeScript linting
- `@types/*` - TypeScript definitions

---

## ⚠️ **Notas Críticas sobre Instalación**

### **Orden Obligatorio:**
1. **Root setup** (turbo, typescript)
2. **Shared package** (otros dependen de este)
3. **Server package** (backend independiente)
4. **Client package** (puede usar shared)

### **Comandos de Verificación:**
```bash
# Verificar workspaces
npm run dev

# Verificar dependencias
npm list --depth=0

# Verificar Prisma
cd server && npm run prisma:check

# Verificar build
npm run build
```

### **Variables de Entorno Requeridas:**
```bash
# Server (.env)
DATABASE_URL="mysql://root@localhost:3306/ecommerce_playground"
CLERK_SECRET_KEY="sk_test_..."
PORT=3001

# Client (.env)
VITE_API_BASE_URL="http://localhost:3001/api"
VITE_CLERK_PUBLISHABLE_KEY="pk_test_..."
```

---

## 🔄 **Estructura del Cliente Reorganizada**

### ✅ **Nueva Estructura Implementada:**
```
client/src/
├── components/
│   ├── products/              # ✅ COMPLETADO
│   │   ├── ProductCard.tsx
│   │   ├── ProductList.tsx
│   │   └── ProductFilter.tsx
│   ├── cart/                  # ✅ COMPLETADO
│   │   ├── AddToCartButton.tsx
│   │   ├── CartItem.tsx
│   │   └── CartSummary.tsx
│   └── layout/                # ✅ COMPLETADO
│       ├── Navbar.tsx
│       ├── Footer.tsx
│       └── MainLayout.tsx
├── services/                  # ✅ COMPLETADO
│   ├── api.ts                 # Configuración Axios
│   ├── products.api.ts        # API de productos
│   └── categories.api.ts      # API de categorías
├── hooks/                     # ✅ COMPLETADO
│   ├── useProducts.ts         # Hook de productos
│   └── useCart.ts             # Hook del carrito
├── types/                     # ✅ COMPLETADO
│   └── index.ts               # Tipos globales
├── utils/                     # ✅ COMPLETADO
│   └── formatPrice.ts         # Utilidades de precio
├── pages/                     # 🔄 EXISTENTE (pendiente actualizar)
│   ├── HomePage.tsx
│   ├── ProductDetailPage.tsx
│   ├── CartPage.tsx
│   └── ...
├── App.tsx                    # 🔄 PENDIENTE actualizar
└── main.tsx                   # 🔄 PENDIENTE actualizar
```

### 🎯 **Próximos Pasos para Cliente:**
1. **Actualizar páginas** para usar nuevos componentes
2. **Configurar React Router** con las nuevas páginas
3. **Integrar Clerk** para autenticación
4. **Implementar TailwindCSS** para estilos
5. **Conectar con API** del servidor
---

#
# 🔄 **ACTUALIZACIÓN: Estructura del Cliente Reorganizada (15 Oct 2025)**

### ✅ **Reorganización Completada Según Arquitectura**

La estructura del cliente ha sido completamente reorganizada para coincidir exactamente con la especificación del documento `arquitectura-carpetas.md`:

#### **Cambios Realizados:**
1. **✅ Agregado servicio `orders.api.ts`** - Funciones para manejo de órdenes
2. **✅ Creado `CartProvider.tsx`** - Contexto global para estado del carrito con persistencia
3. **✅ Actualizados tipos globales** - Interfaces para Order, CreateOrderRequest, ShippingAddress
4. **✅ Eliminadas carpetas innecesarias** - Removidas: `common/`, `public/`, `styles/`, `assets/`
5. **✅ Limpieza de archivos** - Eliminado `.env` mal ubicado en `src/`

#### **Estructura Final Verificada:**
```
client/src/
├── pages/                     # ✅ CONFORME
│   ├── HomePage.tsx
│   ├── ProductDetailPage.tsx
│   ├── CartPage.tsx
│   ├── CheckoutPage.tsx
│   ├── ProfilePage.tsx
│   ├── SignInPage.tsx
│   └── SignUpPage.tsx
├── components/                # ✅ CONFORME
│   ├── products/
│   │   ├── ProductCard.tsx
│   │   ├── ProductList.tsx
│   │   └── ProductFilter.tsx
│   ├── cart/
│   │   ├── AddToCartButton.tsx
│   │   ├── CartItem.tsx
│   │   └── CartSummary.tsx
│   └── layout/
│       ├── Navbar.tsx
│       ├── Footer.tsx
│       └── MainLayout.tsx
├── services/                  # ✅ CONFORME
│   ├── api.ts
│   ├── products.api.ts
│   ├── categories.api.ts
│   └── orders.api.ts          # ✅ NUEVO
├── hooks/                     # ✅ CONFORME
│   ├── useProducts.ts
│   └── useCart.ts
├── context/                   # ✅ CONFORME
│   └── CartProvider.tsx       # ✅ NUEVO
├── types/                     # ✅ CONFORME
│   └── index.ts               # ✅ ACTUALIZADO con tipos de Order
├── utils/                     # ✅ CONFORME
│   └── formatPrice.ts
├── App.tsx                    # ✅ CONFORME
└── main.tsx                   # ✅ CONFORME
```

#### **Nuevos Archivos Implementados:**

**1. `services/orders.api.ts`:**
- Funciones CRUD para órdenes
- Integración con API del servidor
- Manejo de estados de orden
- Funciones: `getOrders`, `getOrderById`, `createOrder`, `updateOrderStatus`, `cancelOrder`

**2. `context/CartProvider.tsx`:**
- Contexto React para estado global del carrito
- Reducer pattern para manejo de estado
- Persistencia automática en localStorage
- Funciones: `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`
- Cálculo automático de totales y contadores

**3. Tipos actualizados en `types/index.ts`:**
- Interface `Order` con campos completos
- Interface `CreateOrderRequest` para checkout
- Interface `ShippingAddress` para envíos
- Enum `OrderStatus` para estados de orden

### 🎯 **Estado Actual del Cliente:**
- **Estructura**: ✅ 100% conforme con arquitectura especificada
- **Componentes**: ✅ Implementados por features (products, cart, layout)
- **Servicios**: ✅ APIs tipadas con manejo de errores
- **Hooks**: ✅ Lógica de estado extraída y reutilizable
- **Contexto**: ✅ Estado global del carrito implementado
- **Tipos**: ✅ Tipado completo end-to-end

### 🔄 **Próximos Pasos Recomendados:**
1. **Integrar CartProvider** en `main.tsx` o `App.tsx`
2. **Actualizar componentes** para usar el nuevo contexto
3. **Implementar páginas** usando los componentes existentes
4. **Configurar React Router** con las rutas definidas
5. **Integrar autenticación** con Clerk
6. **Conectar con API** del servidor para datos reales

La estructura del cliente ahora está completamente alineada con los principios de Feature-Sliced Design y lista para el desarrollo de las funcionalidades restantes.