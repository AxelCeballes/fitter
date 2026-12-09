# Fitter by Alastack

MVP web para gimnasios con panel de recepción y administración, cuentas por gimnasio, persistencia MongoDB y accesos individuales por correo y contraseña.

## Carpetas principales

```text
api/                  Funciones HTTP de Vercel y acceso a MongoDB
  _lib/               Conexión, cookies, sesiones y utilidades
  auth/                Alta, login, sesión y logout
  support/             Herramientas de soporte global auditado
src/                   Aplicación React + Vite
server/src/models/     Modelos Mongoose de dominio
```

## Ejecutar localmente

1. Iniciá MongoDB local o prepará una URI de Atlas.
2. Copiá `.env.example` a `.env.local` y completá `MONGODB_URI`. Para una instancia local se puede usar `mongodb://127.0.0.1:27017/fitter`.
3. Ejecutá `npm install` y `npm run dev`.
4. Abrí `http://localhost:5173`.

El middleware de desarrollo de Vite enruta `/api/*` a las mismas funciones que se publican en Vercel. La URI se usa solo del lado servidor; nunca lleva el prefijo `VITE_`.

## Cuentas, permisos y datos

- En `/login` se puede crear la primera cuenta del gimnasio o iniciar sesión.
- Al crear el gimnasio se importa una copia de los socios, cobros y asistencias ya guardados en el navegador; el estado local original no se borra.
- El dueño puede crear accesos individuales para administración, recepción y entrenadores en Configuración > Accesos del equipo.
- Los datos se guardan por `gymId` en MongoDB. El backend verifica el usuario y el rol en cada operación.
- Las contraseñas se almacenan con scrypt y las sesiones usan cookies `HttpOnly`, `SameSite` y `Secure` en producción.
- La cuenta `alastacksupport@gmail.com` puede entrar al soporte global. Su alta requiere `ALASTACK_SUPPORT_SETUP_KEY`; cada lista, lectura y edición queda en `support_audit`.

## Variables de entorno

Vercel ya tiene `MONGODB_URI` conectado a Atlas en Producción y Preview. `MONGODB_DB` es opcional (por defecto `fitter`). Configurá `ALASTACK_SUPPORT_SETUP_KEY` como variable sensible para el alta inicial de soporte. `ALASTACK_SUPPORT_EMAILS` permite una lista separada por comas; por defecto está limitado a `alastacksupport@gmail.com`.

No subas `.env.local`, `.env` ni secretos al repositorio.

## Deploy en Vercel

El proyecto usa Vite con funciones Node.js en `api/`:

- Install: `npm install`
- Build: `npm run build`
- Output: `dist`

Al subir cambios a `main`, Vercel crea el deployment de producción. La URI de Atlas ya está vinculada al proyecto.
