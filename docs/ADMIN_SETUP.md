# Configuración de Usuario Admin

## Problema: Usuario Admin no aparece en /admin/users

Si registraste un usuario pero no aparece en la página de administración de usuarios, probablemente el usuario no tiene el rol "admin" asignado.

### Solución 1: Crear un usuario admin usando el script

Ejecuta el siguiente comando en la carpeta `server`:

```bash
npm run auth:create-admin
```

Este script:
- Verifica si ya existe un usuario admin
- Si no existe, crea uno con credenciales por defecto
- Muestra las credenciales en la consola

**Credenciales por defecto:**
- Email: `admin@example.com`
- Password: `Admin123!`

**⚠️ IMPORTANTE:** Cambia la contraseña después del primer login.

### Solución 2: Personalizar credenciales del admin

Puedes personalizar las credenciales usando variables de entorno:

```bash
# En el archivo .env del servidor
ADMIN_EMAIL=tu-email@example.com
ADMIN_PASSWORD=TuPasswordSegura123!
ADMIN_NAME=Tu Nombre
```

Luego ejecuta:
```bash
npm run auth:create-admin
```

### Solución 3: Actualizar un usuario existente a admin

Si ya tienes un usuario registrado y quieres convertirlo en admin, puedes usar Prisma Studio:

```bash
npm run prisma:studio
```

1. Abre el navegador en `http://localhost:5555`
2. Selecciona la tabla `User`
3. Encuentra tu usuario
4. Cambia el campo `role` a `admin`
5. Guarda los cambios

## Mejoras Implementadas

### 1. Manejo de Errores Mejorado

El sistema ahora maneja errores específicos:

- **EMAIL_EXISTS**: El email ya está registrado
- **USER_NOT_FOUND**: Usuario no encontrado
- **CANNOT_DELETE_SELF**: No puedes eliminar tu propia cuenta
- **INVALID_CREDENTIALS**: Credenciales inválidas

### 2. Validación de Formularios

Los formularios ahora muestran:
- Errores específicos por campo
- Mensajes personalizados según el tipo de error
- Validación en tiempo real al escribir

### 3. Mensajes de Error Personalizados

Los mensajes de error son más descriptivos:
- "El email ya está en uso" en lugar de "Error al guardar usuario"
- "Usuario no encontrado" en lugar de "Error al actualizar usuario"
- Validación de campos con mensajes específicos

## Verificar que todo funciona

1. **Crear usuario admin:**
   ```bash
   cd server
   npm run auth:create-admin
   ```

2. **Iniciar el servidor:**
   ```bash
   npm run dev
   ```

3. **Iniciar el cliente:**
   ```bash
   cd ../client
   npm run dev
   ```

4. **Probar el login:**
   - Abre `http://localhost:5173/login`
   - Usa las credenciales del admin
   - Deberías ser redirigido a `/admin`

5. **Verificar usuarios:**
   - Ve a `/admin/users`
   - Deberías ver el usuario admin en la lista

## Troubleshooting

### El usuario admin no aparece después de crearlo

1. Verifica que el servidor esté corriendo
2. Revisa la consola del navegador para errores
3. Verifica que el token JWT sea válido
4. Comprueba que la base de datos tenga el usuario:
   ```bash
   npm run prisma:studio
   ```

### Error "Email already exists" al crear admin

Si ya existe un usuario con ese email:
1. Usa Prisma Studio para cambiar el rol a "admin"
2. O usa un email diferente en las variables de entorno

### No puedo acceder a /admin/users

Verifica que:
1. Estés autenticado (token válido)
2. Tu usuario tenga rol "admin"
3. El servidor esté corriendo en el puerto correcto
4. No haya errores en la consola del navegador

## Próximos Pasos

- [ ] Cambiar la contraseña del admin después del primer login
- [ ] Crear usuarios adicionales según sea necesario
- [ ] Configurar permisos personalizados si es necesario
- [ ] Implementar recuperación de contraseña
