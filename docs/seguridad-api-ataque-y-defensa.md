# Documento Maestro de Seguridad API: Ataque y Defensa

Este documento te enseña a pensar como un atacante (pen-tester) y como un defensor (desarrollador de software). Primero, veremos un código CRUD deliberadamente vulnerable. Luego, veremos cómo arreglar cada uno de los problemas.

---

## Parte 1: El Código Vulnerable (La Perspectiva del Atacante)

Aquí está nuestro endpoint CRUD `GET /users/:id` y `POST /users`, pero "infectado" con vulnerabilidades que un pen-tester buscaría activamente. Cada sección describe el ataque.

### Escenario de Código Vulnerable

**`user.service.vulnerable.ts`**
```typescript
// ESTE CÓDIGO ES DELIBERADAMENTE INSEGURO. NO USAR.
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Función para crear un usuario
export const createUser = async (email: string, name: string) => {
  // VULNERABILIDAD: Inyección SQL (A03:2021-Injection)
  // El atacante puede manipular el string `email` para alterar la consulta.
  const query = `INSERT INTO "User" ("email", "name") VALUES ('${email}', '${name}')`;
  return await prisma.$queryRawUnsafe(query);
};

// Función para encontrar un usuario
export const findUserById = async (id: string, currentUserId: string) => {
  // VULNERABILIDAD: Inyección SQL (A03:2021-Injection)
  const user = await prisma.$queryRawUnsafe(`SELECT * FROM "User" WHERE id = ${id}`);

  // VULNERABILIDAD: Control de Acceso Roto (A01:2021-Broken Access Control)
  // La función nunca comprueba si `currentUserId` tiene permiso para ver el perfil de `id`.
  // Esto es un "Insecure Direct Object Reference" (IDOR).
  
  // VULNERABILIDAD: Exposición de Datos Sensibles (A02:2021-Cryptographic Failures)
  // La consulta devuelve todos los campos (*), incluyendo el hash de la contraseña.
  return user;
};
```

**`errorHandler.vulnerable.ts`**
```typescript
// ESTE CÓDIGO ES DELIBERADAMENTE INSEGURO. NO USAR.
import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  // VULNERABILIDAD: Configuración de Seguridad Incorrecta (A05:2021-Security Misconfiguration)
  // En un entorno de producción, nunca se debe enviar el stack trace completo al cliente.
  // Revela información interna del servidor (rutas de archivos, librerías usadas, etc.).
  res.status(500).json({ 
    message: err.message, 
    stack: err.stack // ¡FUGA DE INFORMACIÓN!
  });
};
```

### El Checklist del Pen-Tester Ninja

Un atacante revisaría tu API buscando exactamente estos patrones:

1.  **Ataque de Inyección SQL (OWASP A03:2021)**
    -   **Objetivo:** Manipular las consultas a la base de datos.
    -   **Técnica:** El atacante prueba el endpoint `GET /users/123`. En lugar de `123`, envía `123 OR 1=1`. La consulta vulnerable se convierte en `SELECT * FROM "User" WHERE id = 123 OR 1=1`, devolviendo **todos los usuarios** de la base de datos.
    -   **Impacto:** Robo masivo de datos, bypass de lógica, posible eliminación de datos (`123; DROP TABLE "User"`).

2.  **Ataque de Control de Acceso Roto / IDOR (OWASP A01:2021)**
    -   **Objetivo:** Acceder a datos que no le pertenecen.
    -   **Técnica:** El atacante está autenticado con su `userId = 10`. Llama a `GET /users/1`, `GET /users/2`, `GET /users/3`, etc. Como el código no valida si el `userId=10` puede ver el perfil de otros, el atacante puede extraer la información de todos los usuarios simplemente cambiando el número en la URL.
    -   **Impacto:** Fuga masiva de datos privados de otros usuarios.

3.  **Ataque por Exposición de Datos Sensibles (OWASP A02:2021)**
    -   **Objetivo:** Obtener información sensible que pueda ser explotada.
    -   **Técnica:** El atacante explota la vulnerabilidad de IDOR. Al ver los perfiles de otros usuarios, nota que la respuesta JSON incluye el campo `password`. Aunque sea un hash, puede intentar romperlo offline con herramientas como Hashcat o John the Ripper.
    -   **Impacto:** Robo de credenciales.

4.  **Ataque por Fuga de Información del Servidor (OWASP A05:2021)**
    -   **Objetivo:** Entender la estructura interna del servidor para planear ataques más sofisticados.
    -   **Técnica:** El atacante envía deliberadamente una petición malformada para causar un error 500. El `errorHandler` vulnerable le devuelve un JSON con el `stack trace` completo. Ahora sabe qué versión de Node.js usas, qué librerías, y las rutas exactas de los archivos en tu servidor (`/home/user/project/src/...`).
    -   **Impacto:** Facilita futuros ataques al exponer la superficie de ataque interna.

---

## Parte 2: El Código Seguro (La Perspectiva del Desarrollador)

Ahora, como desarrollador, tu trabajo es "curar" el código y cerrar todas estas puertas. Así es como se soluciona cada vulnerabilidad.

### La Cura para la Inyección SQL: Usar el ORM Correctamente

**NUNCA** construyas consultas concatenando strings. Usa siempre los métodos parametrizados de tu ORM (Prisma).

**`user.service.secure.ts` (Fragmento)**
```typescript
// CURA: Prisma parametriza automáticamente las entradas para prevenir inyecciones.
export const findUserById = async (id: number) => {
  const user = await prisma.user.findUnique({
    where: { id }, // Prisma se encarga de la seguridad aquí.
  });
  return user;
};
```

### La Cura para el Control de Acceso Roto: Verificar la Propiedad

Siempre valida que el usuario que hace la petición tiene derecho a acceder o modificar el recurso.

**`user.service.secure.ts` (Fragmento)**
```typescript
// `currentUserId` se obtendría de la sesión del usuario (ej. de un token JWT)
export const findUserById = async (id: number, currentUserId: number) => {
  // CURA: Primer chequeo de autorización.
  if (id !== currentUserId) {
    // También podrías tener roles de admin, aquí iría esa lógica.
    throw new ForbiddenError('No tienes permiso para acceder a este recurso.');
  }

  const user = await prisma.user.findUnique({ where: { id } });
  // ...
};
```

### La Cura para la Exposición de Datos Sensibles: Proyección

Usa la funcionalidad `select` de tu ORM para pedir explícitamente solo los campos que necesitas. Nunca devuelvas `*`.

**`user.service.secure.ts` (Fragmento)**
```typescript
export const findUserById = async (id: number, /*...*/) => {
  const user = await prisma.user.findUnique({
    where: { id },
    // CURA: Pedimos solo los campos seguros y necesarios.
    select: {
      id: true,
      email: true,
      name: true
    }
  });
  // ...
};
```

### La Cura para la Fuga de Información: Manejador de Errores Seguro

El manejador de errores debe detectar si está en entorno de `producción` o `desarrollo`.

**`errorHandler.secure.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err); // Siempre loguea el error para debugging interno.

  // CURA: En producción, envía una respuesta genérica.
  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({ message: 'Ha ocurrido un error inesperado.' });
  }

  // En desarrollo, puedes enviar más información si quieres.
  return res.status(500).json({ message: err.message, stack: err.stack });
};
```
