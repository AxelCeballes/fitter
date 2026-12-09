# Fitter by Alastack

MVP de gestión y control de acceso para gimnasios. La interfaz funciona con datos mock persistidos en `localStorage`; la carpeta `server` deja preparado el modelo de dominio y el arranque de Express/Mongoose.

## Estructura

```text
client (raíz del repositorio)
├── index.html
├── src/
│   ├── App.jsx       # shell, navegación, módulos y formularios
│   ├── data.js       # datos mock y utilidades de estado/ARS
│   ├── main.jsx
│   └── styles.css
├── package.json
└── vite.config.js
server/
├── .env.example
└── src/
    ├── index.js
    └── models/index.js # Member, Plan, Payment, Attendance, WorkoutRoutine
```

## Ejecutar

```bash
npm install
npm run dev
```

La app corre en `http://localhost:5173`. Los cambios de socios, pagos y asistencias se guardan en el navegador. Para iniciar la API: `cd server`, `npm install`, copiar `.env.example` a `.env` y `npm run dev`.

## Esquemas MongoDB

- **Member**: nombre, apellido, DNI único (7–8 dígitos), WhatsApp, fecha de nacimiento, objetivo, plan, vencimiento, estado y avatar.
- **Plan**: nombre, precio entero en ARS, duración, frecuencia semanal y estado.
- **Payment**: socio, plan, monto ARS, método, fecha, período cubierto y estado del movimiento.
- **Attendance**: socio, fecha de ingreso, decisión de acceso y motivo de rechazo.
- **WorkoutRoutine**: socio, entrenador, nombre, vigencia y días ordenados con ejercicios, series, repeticiones, descanso y notas.

Los precios se almacenan como enteros en ARS. Las fechas usan `Date` en MongoDB; el frontend mock conserva `YYYY-MM-DD` para vencimientos.

## Publicar en Vercel

Conectá el repositorio privado `AxelCeballes/fitter` a Vercel. La configuración para Vite es:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm ci`

No requiere variables de entorno para la vista mock. Vercel genera una URL HTTPS al completar el primer deployment.
