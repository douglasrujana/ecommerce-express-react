# 🚀 Setup del Monorepo - Category Management System

## Descripción

Sistema completo de gestión de categorías con **diseño Jony Ive** y **UX excepcional**. Incluye:

- **Backend**: Express + TypeScript + Prisma + Redis
- **Frontend**: React + TypeScript + Tailwind + Framer Motion  
- **Shared**: Esquemas Zod compartidos

## ⚡ Inicio Rápido

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Base de Datos

```bash
# Generar cliente Prisma
cd server
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Poblar con datos de ejemplo
npm run prisma:seed
```

### 3. Iniciar Monorepo

```bash
# Desde la raíz del proyecto
npm run dev
```

Esto iniciará automáticamente:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001
- **API**: http://localhost:3001/api

## 🎯 Acceder al Category Manager

Una vez que el monorepo esté ejecutándose:

1. Abrir: http://localhost:5173
2. Navegar a: **Administración > Gestión de Categorías**
3. O directamente: http://localhost:5173/admin/categories

## 🌟 Características Implementadas

### ✅ Backend (Completado)
- [x] **Database Layer**: Prisma schema con jerarquías
- [x] **API Layer**: RESTful endpoints con validación
- [x] **Cache Layer**: Redis con invalidación inteligente
- [x] **Error Handling**: Manejo elegante de errores
- [x] **Security**: Rate limiting y validación

### ✅ Frontend (Completado)
- [x] **CategoryList**: Tabla elegante con filtros y búsqueda
- [x] **CategoryForm**: Formulario con React Hook Form + Zod
- [x] **CategoryTreeView**: Vista de árbol con drag & drop
- [x] **CategoryStats**: Dashboard con métricas visuales
- [x] **UI Components**: Sistema de diseño Jony Ive

### 🎨 Diseño Jony Ive Aplicado
- **Simplicidad**: Interfaces limpias sin elementos innecesarios
- **Funcionalidad**: Cada elemento tiene un propósito claro
- **Microinteracciones**: Animaciones sutiles y significativas
- **Tipografía**: Jerarquía visual clara y legible
- **Espaciado**: Uso generoso del espacio en blanco

## 🛠️ Tecnologías Utilizadas

### Backend
- **Express 5**: Framework web moderno
- **TypeScript**: Type safety completo
- **Prisma**: ORM con migraciones automáticas
- **Redis**: Cache inteligente con invalidación
- **Zod**: Validación de esquemas

### Frontend
- **React 19**: Hooks modernos y concurrent features
- **TypeScript**: Type safety en toda la aplicación
- **Tailwind CSS**: Utility-first styling
- **Framer Motion**: Animaciones fluidas
- **React Hook Form**: Formularios performantes
- **@dnd-kit**: Drag & drop accesible

### Monorepo
- **Turbo**: Build system optimizado
- **Workspaces**: Gestión de dependencias compartidas
- **Shared**: Tipos y esquemas reutilizables

## 📋 Scripts Disponibles

### Raíz del Proyecto
```bash
npm run dev      # Iniciar todo el monorepo
npm run build    # Build de producción
npm run test     # Ejecutar todos los tests
npm run lint     # Linting de código
npm run clean    # Limpiar builds
```

### Server
```bash
cd server
npm run dev              # Desarrollo con hot reload
npm run prisma:studio    # Interfaz visual de BD
npm run prisma:seed      # Poblar con datos de ejemplo
npm run test:unit        # Tests unitarios
```

### Client
```bash
cd client
npm run dev       # Desarrollo con Vite
npm run build     # Build de producción
npm run preview   # Preview del build
npm run test:e2e  # Tests end-to-end
```

## 🗂️ Estructura del Proyecto

```
ecommerce-express-react/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/
│   │   │   ├── categories/    # Sistema de categorías
│   │   │   └── ui/           # Componentes de diseño
│   │   ├── hooks/            # Custom hooks
│   │   ├── services/         # API clients
│   │   └── types/           # Tipos TypeScript
│   └── package.json
├── server/                 # Backend Express
│   ├── src/
│   │   ├── features/
│   │   │   └── categories/   # Lógica de categorías
│   │   ├── config/          # Configuración
│   │   └── middlewares/     # Middlewares
│   ├── prisma/             # Schema y migraciones
│   └── package.json
├── shared/                 # Código compartido
│   └── src/schemas/        # Esquemas Zod
├── turbo.json             # Configuración Turbo
└── package.json           # Configuración raíz
```

## 🎯 Funcionalidades del Category Manager

### 📊 Dashboard de Estadísticas
- Métricas clave con animaciones de conteo
- Indicador de salud del catálogo
- Cards elegantes con colores semánticos

### 📋 Vista de Lista
- Tabla responsive con ordenamiento
- Búsqueda en tiempo real
- Filtros avanzados colapsables
- Acciones en lote para múltiples elementos

### 🌳 Vista de Árbol
- Jerarquía visual con drag & drop
- Expansión/colapso con animaciones
- Reordenamiento intuitivo
- Indicadores de profundidad

### 📝 Formularios Elegantes
- Validación en tiempo real con Zod
- Upload de imágenes con drag & drop
- Microinteracciones en cada campo
- Estados de error empáticos

## 🔧 Configuración Avanzada

### Variables de Entorno

#### Server (.env)
```bash
DATABASE_URL="mysql://root@localhost:3306/ecommerce_playground"
PORT=3001
NODE_ENV=development

# Redis (opcional)
REDIS_HOST=localhost
REDIS_PORT=6379

# Clerk Auth (opcional para desarrollo)
CLERK_SECRET_KEY="sk_test_development_key"
CLERK_PUBLISHABLE_KEY="pk_test_development_key"
```

#### Client (.env)
```bash
VITE_API_BASE_URL=http://localhost:3001/api
VITE_NODE_ENV=development
VITE_CLERK_PUBLISHABLE_KEY=pk_test_development_key
```

### Base de Datos

El proyecto usa MySQL por defecto. Para cambiar a PostgreSQL:

1. Actualizar `DATABASE_URL` en `server/.env`
2. Cambiar `provider` en `server/prisma/schema.prisma`
3. Ejecutar `npm run prisma:migrate`

### Redis (Opcional)

Redis mejora el rendimiento con cache inteligente:

1. Instalar Redis localmente
2. Configurar variables `REDIS_*` en `server/.env`
3. El sistema funciona sin Redis (usa cache en memoria)

## 🚨 Troubleshooting

### Puerto en Uso
```bash
# Verificar qué usa el puerto
netstat -ano | findstr :3001
netstat -ano | findstr :5173

# Cambiar puerto en .env si es necesario
```

### Problemas de Base de Datos
```bash
# Resetear base de datos
cd server
npm run prisma:migrate reset
npm run prisma:seed
```

### Dependencias Desactualizadas
```bash
# Reinstalar dependencias
rm -rf node_modules */node_modules
npm install
```

### Cache de Turbo
```bash
# Limpiar cache de Turbo
npx turbo clean
npm run clean
```

## 📚 Recursos Adicionales

- **Documentación Completa**: `client/src/components/categories/README.md`
- **API Endpoints**: `server/docs/API.md`
- **Cache Strategy**: `server/docs/CACHE.md`
- **Design System**: `client/src/components/ui/README.md`

## 🎉 ¡Listo para Desarrollar!

El sistema está completamente configurado y listo para usar. El Category Manager implementa las mejores prácticas de UX siguiendo los principios de Jony Ive, con una arquitectura técnica sólida y escalable.

**¡Disfruta desarrollando con este sistema de categorías excepcional!** 🚀