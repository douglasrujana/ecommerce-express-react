# Receta Universal para un Endpoint de API (Patrón CRUD Senior)

Este documento describe un patrón estandarizado y robusto para construir un endpoint de API (ej. `GET /users/:id`) que cumple con los criterios de calidad de nivel senior. Sigue este patrón como una "receta" para tus operaciones CRUD.

---

## El Escenario: `Obtener un Usuario por ID`

Vamos a implementar `GET /api/v1/users/:id`.

### Estructura de Archivos Sugerida (por funcionalidad)

```
src/
├── features/
│   └── users/
│       ├── user.routes.ts       # 1. Definición de la ruta y middlewares
│       ├── user.controller.ts   # 3. Orquestador de la petición
│       ├── user.service.ts      # 4. Lógica de negocio
│       ├── user.validation.ts   # 2. Esquemas de validación (Zod)
│       └── user.types.ts        # (Opcional) Tipos específicos del módulo
└── middlewares/
    └── errorHandler.ts      # 5. Middleware de errores centralizado
```

---

## La Receta Paso a Paso

### Paso 1: La Validación (El Guardián)

Define un esquema con Zod para validar cualquier dato que venga del exterior. Para `GET /users/:id`, validamos los `params`.

**`src/features/users/user.validation.ts`**
```typescript
import { z } from 'zod';

export const getUserSchema = z.object({
  params: z.object({
    // Aseguramos que el ID sea un string numérico y lo transformamos a número
    id: z.string().regex(/^\d+$/, "El ID debe ser un número").transform(Number),
  }),
});
```

### Paso 2: La Ruta (El Punto de Entrada)

Define la ruta en Express y conecta un middleware de validación antes de llegar al controlador.

**`src/features/users/user.routes.ts`**
```typescript
import { Router } from 'express';
import { getUserById } from './user.controller';
import { validate } from '../../middlewares/validate'; // Middleware genérico de validación
import { getUserSchema } from './user.validation';

const router = Router();

// La petición primero pasa por `validate` y si es exitosa, llega a `getUserById`
router.get('/users/:id', validate(getUserSchema), getUserById);

export default router;
```

*Nota: Necesitarás un middleware `validate` genérico que ejecute el `parse` de Zod y llame a `next(error)` si falla.*

### Paso 3: El Controlador (El Director de Tráfico)

El controlador es "tonto". Su única misión es dirigir el tráfico: extrae datos de la petición, llama al servicio apropiado y envía la respuesta. No contiene lógica de negocio.

**`src/features/users/user.controller.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';
import * as userService from './user.service';

// Envolvemos la lógica en un async-try-catch para delegar errores al middleware central
export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // La validación ya ocurrió, `req.params.id` es un número seguro
    const id = Number(req.params.id);

    const user = await userService.findUserById(id);

    // El servicio nos dirá si el usuario no existe lanzando un error (manejado por el catch)
    res.status(200).json(user);

  } catch (error) {
    // Si algo falla (ej. usuario no encontrado), lo pasamos al siguiente middleware
    next(error);
  }
};
```

### Paso 4: El Servicio (El Cerebro)

Aquí vive la lógica de negocio. El servicio no sabe nada de `req` o `res`. Recibe datos puros, ejecuta la lógica y devuelve un resultado o lanza un error.

**`src/features/users/user.service.ts`**
```typescript
import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../../errors/NotFoundError'; // Un error custom

const prisma = new PrismaClient();

export const findUserById = async (id: number) => {
  const user = await prisma.user.findUnique({
    where: { id },
    // OPTIMIZACIÓN DE MEMORIA/RED: Pedir solo los campos que realmente necesitas.
    // Evita traer datos pesados (ej. blobs) o sensibles (ej. password hash) si no se usarán.
    select: {
      id: true,
      email: true,
      name: true,
    }
  });

  if (!user) {
    // Lanzamos un error específico que nuestro manejador de errores entenderá
    throw new NotFoundError(`Usuario con ID ${id} no encontrado`);
  }

  // Ya no es necesario eliminar la password, pues nunca se pidió a la BD.
  return user;
};
```

### Paso 5: El Manejador de Errores (La Red de Seguridad)

Un único middleware al final de tu cadena de Express que atrapa todos los errores pasados por `next(error)`.

**`src/middlewares/errorHandler.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { NotFoundError } from '../errors/NotFoundError';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  // Log del error (puedes usar un logger como Winston)
  console.error(err);

  if (err instanceof ZodError) {
    return res.status(400).json({ 
      message: 'Error de validación',
      errors: err.errors.map(e => ({ path: e.path, message: e.message }))
    });
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({ message: err.message });
  }

  // Error genérico del servidor
  return res.status(500).json({ message: 'Ha ocurrido un error inesperado en el servidor' });
};
```

---

## Sobre el Ciclo de Vida y la Memoria en JavaScript

Un evaluador senior sabe que en Node.js no gestionas la memoria manualmente como en C++. El motor V8 usa un **Recolector de Basura (Garbage Collector)**.

**¿Cómo encaja este patrón con una buena gestión de memoria?**

1.  **Ámbito de Variables (Scope):** Todas las variables (`id`, `user`, etc.) se declaran dentro del ámbito de la función del controlador (`getUserById`). Una vez que `res.json()` se ejecuta y la petición termina, estas variables pierden su referencia y son elegibles para que el recolector de basura las elimine. **Este patrón fomenta naturalmente el scope correcto.**

2.  **Ausencia de Estado Global:** El servicio y el controlador no mantienen estado. Cada llamada es independiente. Esto previene "memory leaks" donde los datos de una petición se quedan "colgados" y no se liberan.

3.  **Ciclo de Vida del Script:**
    -   **Inicio:** La petición llega a `user.routes.ts`.
    -   **Validación:** Pasa por el middleware `validate`.
    -   **Ejecución:** `user.controller.ts` se ejecuta. Llama a `user.service.ts`.
    -   **Acceso a Datos:** El servicio usa `prisma` para hablar con la BD.
    -   **Respuesta/Fin:** El controlador envía la respuesta con `res.json()`. En este punto, el ciclo de la petición termina. Todas las variables y closures creadas durante este ciclo quedan sin referencias y el Garbage Collector puede limpiar la memoria.
    -   **Excepción (Error):** Si en cualquier punto se llama a `next(error)`, el ciclo salta directamente al `errorHandler.ts`, que envía una respuesta de error y finaliza el ciclo de la misma manera.

Al seguir esta receta, no solo estás escribiendo código limpio y modular, sino que inherentemente estás trabajando **a favor** del motor de JavaScript y su gestión de memoria, que es exactamente lo que un evaluador senior quiere ver.

---

## Optimizaciones Explícitas de Memoria y Rendimiento (Nivel Avanzado)

Aunque el patrón base es robusto, un ingeniero senior busca activamente puntos de optimización. Aquí hay acciones explícitas que puedes tomar:

### 1. Paginación Obligatoria para Listas

Nunca devuelvas una lista de recursos sin paginación. Cargar miles de registros en memoria puede agotar los recursos del servidor y causar un crash.

**Ejemplo de servicio con paginación:**
```typescript
export const findAllUsers = async (page: number = 1, limit: number = 20) => {
  // OPTIMIZACIÓN DE MEMORIA: `skip` y `take` previenen que la base de datos
  // devuelva (y Node.js cargue en memoria) la tabla entera.
  const users = await prisma.user.findMany({
    skip: (page - 1) * limit,
    take: limit,
    select: { id: true, email: true, name: true } // También aplica la selección de campos
  });
  return users;
};
```

### 2. Caching para Lecturas Frecuentes

Si tienes datos que se leen muy a menudo pero cambian poco (ej. categorías de productos, perfiles de usuario populares), usa un caché para evitar ir a la base de datos cada vez. Esto intercambia memoria RAM (para guardar el caché) por una latencia mucho menor y menos carga en la BD.

-   **Estrategia:** Usa una librería como `ioredis` (que ya tienes) para conectar con un servidor de **Redis**.
-   **Flujo:**
    1.  Al pedir un recurso, primero busca en Redis.
    2.  Si está en el caché (`cache hit`), devuélvelo directamente.
    3.  Si no está (`cache miss`), búscalo en la base de datos (Prisma).
    4.  Guarda el resultado en Redis con un tiempo de expiración (TTL) antes de devolverlo.
    5.  **Importante:** Define una estrategia de invalidación. Cuando el recurso se actualiza (ej. `UPDATE user`), debes eliminar la entrada correspondiente del caché.

### 3. Uso de Streams para Datos Grandes

Para manejar archivos (subidas/descargas) o payloads JSON muy grandes, no los cargues completos en memoria. Usa **Node.js Streams**.

-   **Ejemplo:** Al subir una imagen, en lugar de usar un middleware como `multer` que la guarde en memoria, usa una librería como `busboy` para procesar el stream de subida directamente y enviarlo a un servicio de almacenamiento (como S3) en trozos (`chunks`). Esto mantiene el uso de memoria bajo y constante, sin importar el tamaño del archivo.

### 4. Offloading de Tareas Pesadas a Worker Threads

El Event Loop de Node.js es de un solo hilo. Una operación que consuma mucho CPU (ej. procesar una imagen, generar un reporte complejo) lo bloqueará, y tu servidor no podrá responder a otras peticiones. 

-   **Solución:** Delega estas tareas a un `worker_thread`. El worker se ejecuta en un hilo separado, realiza el trabajo pesado y notifica al hilo principal cuando ha terminado, sin bloquear el flujo normal de peticiones.

### 5. Liberación Explícita de Referencias (Optimización Prematura)

En código extremadamente sensible al rendimiento o la memoria, podrías ver esto:

```typescript
let largeObject = getLargeObject();
// ...usar largeObject...
largeObject = null; // Ayuda al GC a identificar que el objeto ya no se necesita
```

-   **Advertencia:** En el 99% de los casos en una API web, esto es **optimización prematura**. El motor V8 es muy bueno detectando cuándo una variable sale de su ámbito (scope). Preocúpate más por mantener los scopes limpios y cortos (como ya hace el patrón) que por "limpiar" manualmente las variables.
