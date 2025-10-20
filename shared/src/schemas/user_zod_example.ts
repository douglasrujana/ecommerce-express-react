// shared/src/schemas/user.ts

/*
1. Defines el Esquema UNA SOLA VEZ: En tu directorio shared, creas un archivo, por ejemplo, shared/src/schemas/user.ts. Dentro, defines un esquema de Zod.
*/

import { z } from 'zod';

export const userRegistrationSchema = z.object({
  name: z.string().min(2, "El nombre es demasiado corto"),
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

// ¡La magia de Zod! Inferimos el tipo de TypeScript directamente del esquema.
export type UserRegistrationData = z.infer<typeof userRegistrationSchema>;

/*
2. El Servidor lo Usa como Guardián de la API: Tu backend (server) importa userRegistrationSchema desde shared. Lo usa para validar los datos que llegan en las peticiones HTTP (req.body).
*/


/*
// server/src/routes/auth.ts
import { Router } from 'express';
import { userRegistrationSchema }.from 'shared/schemas/user'; // <-- Importado del monorepo

const router = Router();

router.post('/register', (req, res) => {
  try {
    // Zod valida el cuerpo de la petición. Si falla, lanza un error.
    const validatedData = userRegistrationSchema.parse(req.body);

    // Si llegamos aquí, los datos son seguros.
    // Ahora puedes usar `validatedData` para crear el usuario en la BD.
    // `validatedData` tiene el tipado correcto gracias a la inferencia de Zod.
    // ej. createUserInDatabase(validatedData);

    res.status(201).send({ message: 'Usuario creado' });
  } catch (error) {
    // Si la validación falla, Zod produce errores detallados.
    res.status(400).send({ errors: error.errors });
  }
});
*/

/*
2. El Cliente lo Usa para Validar Formularios: Tu frontend (client) también importa userRegistrationSchema y UserRegistrationData. Lo usa para la validación del formulario en tiempo real, antes de enviar la petición.
*/

/*
// client/src/components/RegistrationForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { userRegistrationSchema, UserRegistrationData } from 'shared/schemas/user'; // <-- Importado del monorepo

function RegistrationForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<UserRegistrationData>({
    resolver: zodResolver(userRegistrationSchema) // ¡Conectas Zod con react-hook-form!
  });

  const onSubmit = (data: UserRegistrationData) => {
    // `data` ya está validada por Zod y tiene el tipado correcto.
    // Ahora puedes enviar esto a la API con la confianza de que es válido.
    fetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' }
    });
  };
  // ... resto del JSX del formulario que muestra los `errors`
*/

/*
// Los Beneficios Clave para tu Entrevista
// Cuando te pregunten por qué elegiste esta arquitectura, puedes explicar estos puntos:

Principio DRY (Don't Repeat Yourself): "Defino mis reglas de validación y la forma de mis datos una sola vez. Esto reduce la duplicación de código, minimiza la posibilidad de errores y hace que el sistema sea más fácil de mantener".

Seguridad de Tipos de Extremo a Extremo (End-to-End Type Safety): "Gracias a la inferencia de tipos de Zod, el mismo esquema que valida los datos en el runtime también genera los tipos de TypeScript que uso en tiempo de desarrollo. Esto crea un contrato robusto entre el cliente y el servidor. Sé con certeza que la forma de los datos que mi frontend envía es exactamente la que mi backend espera, eliminando toda una categoría de bugs de desincronización".

Mantenimiento y Refactorización Simplificados: "Si necesito agregar un nuevo campo al formulario de registro, solo tengo que modificar el userRegistrationSchema en el paquete shared. Automáticamente, el tipo de TypeScript se actualiza, la validación del backend lo requiere y el formulario del frontend sabe de su existencia. El compilador de TypeScript me avisará en todos los lugares que necesiten ser actualizados".

Mejor Experiencia de Usuario: "La validación se ejecuta en el cliente primero, dándole al usuario feedback instantáneo sin necesidad de una llamada a la API. Esto ahorra una ida y vuelta a la red solo para descubrir que el email era inválido".

En resumen, Zod no es solo una librería de validación, es la columna vertebral de tu contrato de datos entre el frontend y el backend. Usarlo en un monorepo es la forma moderna y profesional de construir aplicaciones full-stack robustas y mantenibles.

3 context items
*/